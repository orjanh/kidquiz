(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const screen = $("#screen");
  const SHAPES = ["▲", "◆", "●", "■"];

  const steps = [{ kind: "start", n: 0 }];
  let qCount = 0;
  QUIZ.rounds.forEach((round, ri) => {
    steps.push({ kind: "round", round, ri, n: qCount + 1 });
    round.questions.forEach((q, qi) => steps.push({ kind: "q", round, ri, q, n: ++qCount, key: `${ri}-${qi}` }));
  });
  steps.push({ kind: "end", n: qCount });
  const TOTAL = qCount;
  const HALFWAY = Math.ceil(TOTAL / 2);
  const MEMORY_SECONDS = 8;
  const breakPos = steps.findIndex((s) => s.kind === "q" && s.n === HALFWAY) + 1;
  steps.splice(breakPos, 0, { kind: "break", n: HALFWAY });

  let state = fresh();
  function fresh() { return { pos: 0, answers: {}, guesses: {}, memoryReady: {} }; }
  // Svarene lagres som originalindeks; 0 er alltid riktig svar.
  const score = () => Object.values(state.answers).filter((v) => v === 0).length;
  const isZoomQuestion = (q) => q.type === "image" && !q.fullImage;

  function shuffledOrder(key, n) {
    let h = 2166136261;
    for (const c of key + "elias") h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const idx = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) {
      h = Math.imul(h ^ (h >>> 13), 2246822507) >>> 0;
      const j = h % (i + 1);
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return idx;
  }

  // ---------------------------------------------------------------- lyd
  const Sound = (() => {
    let ctx, master, bgGain, padBus, delayIn, delayNode, noiseBuf, intervalId;
    let nextTime = 0, step = 0, songIndex = 0, playing = false, wanted = false;
    let active = document.visibilityState === "visible";
    let enabled = true;
    const BARS = 32;
    const musicVoices = new Map();
    const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const _ = null;
    const SONGS = [
      {
        name: "Bursdagsbeat", bpm: 128,
        pad: [[57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62]],
        bass: [45, 41, 48, 43],
        arp: [[69, 72, 76, 81], [65, 69, 72, 77], [67, 72, 76, 79], [67, 71, 74, 79]],
        lead: [
          81,_,_,79,_,_,76,_,_,_,79,_,76,_,74,_,
          72,_,_,74,_,_,76,_,_,_,72,_,69,_,_,_,
          72,_,_,74,_,_,76,_,_,_,79,_,81,_,79,_,
          79,_,_,_,74,_,_,_,71,_,74,_,79,_,_,_,
          81,_,_,79,_,_,76,_,_,_,79,_,76,_,74,_,
          72,_,_,74,_,_,76,_,_,_,77,_,76,_,74,_,
          72,_,_,_,76,_,79,_,84,_,_,_,83,_,_,_,
          79,_,_,_,_,_,_,_,74,_,76,_,79,_,83,_,
        ],
      },
      {
        // Griegs melodi fra 1875 er falt i det fri; lydene og arrangementet lages her.
        name: "Dovregubbens hall – spillremiks", bpm: 110, leadFromStart: true,
        pad: [[59, 62, 66], [59, 62, 66], [59, 62, 66], [62, 66, 69]],
        bass: [47, 47, 47, 50],
        arp: [[71, 74, 78, 83], [71, 74, 78, 83], [71, 74, 78, 83], [74, 78, 81, 86]],
        lead: [
          71,_,73,_,74,_,76,_,78,_,74,_,78,_,_,_,
          77,_,73,_,77,_,_,_,76,_,72,_,76,_,_,_,
          71,_,73,_,74,_,76,_,78,_,74,_,78,_,83,_,
          81,_,78,_,74,_,78,_,81,_,_,_,_,_,_,_,
        ],
      },
    ];
    const ARP_PAT = [0, 1, 2, 3, 1, 2, 3, 2, 0, 1, 2, 3, 2, 3, 1, 3];
    SONGS.forEach((song) => {
      song.leadLengths = song.lead.map((m, i) => {
        if (m == null) return 0;
        let n = 1;
        while (n < 6 && song.lead[(i + n) % song.lead.length] == null) n++;
        return n;
      });
    });
    const stepDuration = () => 60 / SONGS[songIndex].bpm / 4;
    const isActive = () => active && document.visibilityState === "visible";

    function ensure() {
      if (!isActive()) return false;
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; }
      catch (error) { console.warn("Kunne ikke velge lydmodus for avspilling.", error); }
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -12; comp.ratio.value = 4;
        comp.connect(ctx.destination);
        master = ctx.createGain(); master.gain.value = 0.9; master.connect(comp);
        bgGain = ctx.createGain(); bgGain.gain.value = 0; bgGain.connect(master);
        padBus = ctx.createGain(); padBus.connect(bgGain);
        delayIn = ctx.createGain();
        delayNode = ctx.createDelay(1);
        const fb = ctx.createGain(), wet = ctx.createGain(), lp = ctx.createBiquadFilter();
        delayNode.delayTime.value = stepDuration() * 3; fb.gain.value = 0.38; wet.gain.value = 0.5;
        lp.type = "lowpass"; lp.frequency.value = 2800;
        delayIn.connect(delayNode); delayNode.connect(lp); lp.connect(fb); fb.connect(delayNode); lp.connect(wet); wet.connect(bgGain);
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state !== "running") ctx.resume().catch((error) => console.error("Kunne ikke starte lyden.", error));
      return true;
    }

    function rememberMusicVoice(source, gain, dest) {
      if (dest !== bgGain && dest !== padBus) return;
      musicVoices.set(source, gain);
      source.addEventListener("ended", () => musicVoices.delete(source), { once: true });
    }

    function tone(freq, t, dur, { type = "square", vol = 0.2, dest = master, slideTo, detune = 0, cutoff = 0, cutoffEnd, q = 1, attack = 0.005, send = 0 } = {}) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      o.detune.value = detune;
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      let node = o;
      if (cutoff) {
        const f = ctx.createBiquadFilter();
        f.type = "lowpass"; f.Q.value = q;
        f.frequency.setValueAtTime(cutoff, t);
        if (cutoffEnd) f.frequency.exponentialRampToValueAtTime(cutoffEnd, t + dur);
        node.connect(f); node = f;
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.02));
      node.connect(g).connect(dest);
      if (send) { const s = ctx.createGain(); s.gain.value = send; g.connect(s).connect(delayIn); }
      o.start(t); o.stop(t + dur + attack + 0.05);
      rememberMusicVoice(o, g, dest);
    }
    function noise(t, dur, vol, dest = master, freq = 6000, { type = "highpass", freqEnd, q = 1, attack = 0.001 } = {}) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noiseBuf; s.loop = true;
      f.type = type; f.Q.value = q;
      f.frequency.setValueAtTime(freq, t);
      if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f).connect(g).connect(dest);
      s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
      rememberMusicVoice(s, g, dest);
    }

    const drum = {
      kick(t, vol = 0.9) {
        tone(170, t, 0.28, { type: "sine", vol, dest: bgGain, slideTo: 42 });
        tone(1800, t, 0.015, { type: "square", vol: 0.08, dest: bgGain });
        padBus.gain.cancelScheduledValues(t);
        padBus.gain.setValueAtTime(0.2, t);
        padBus.gain.linearRampToValueAtTime(1, t + 0.24);
      },
      clap(t, vol = 0.35) {
        [0, 0.012, 0.024].forEach((d) => noise(t + d, 0.03, vol, bgGain, 1400, { type: "bandpass", q: 0.8 }));
        noise(t + 0.03, 0.18, vol * 0.7, bgGain, 1400, { type: "bandpass", q: 0.8 });
      },
      hat(t, open = false, vol = 0.12) { noise(t, open ? 0.2 : 0.045, vol, bgGain, 8000); },
      crash(t) { noise(t, 1.8, 0.22, bgGain, 3500); },
      snare(t, vol) { noise(t, 0.1, vol, bgGain, 1800); tone(220, t, 0.06, { type: "triangle", vol: vol * 0.6, dest: bgGain }); },
      riser(t, dur) { noise(t, dur, 0.18, bgGain, 400, { type: "bandpass", freqEnd: 9000, q: 2, attack: dur * 0.9 }); },
    };

    function playStep(s, t) {
      const song = SONGS[songIndex];
      const SIXTEENTH = stepDuration(), BAR = SIXTEENTH * 16;
      const i = s % 16, barAbs = Math.floor(s / 16), bar = barAbs % 4;
      const section = Math.floor(barAbs / 8) % 4; // 0 groove, 1 + melodi, 2 breakdown, 3 drop
      const barInSec = barAbs % 8;
      const drums = section !== 2;
      const lastBarOfBreak = section === 2 && barInSec === 7;

      if (i === 0 && barInSec === 0 && (section === 1 || section === 3)) drum.crash(t);
      if (drums) {
        if (i % 4 === 0) drum.kick(t);
        if (i === 4 || i === 12) drum.clap(t, section === 0 ? 0.25 : 0.35);
        if (i % 4 === 2) drum.hat(t, true, 0.09);
        else if (section === 3 || i % 2 === 0) drum.hat(t, false, section === 3 ? 0.07 : 0.05);
      } else if (lastBarOfBreak) {
        if (i === 0) drum.riser(t, BAR);
        if (i < 8 ? i % 2 === 0 : true) drum.snare(t, 0.08 + (i / 16) * 0.3);
      } else if (i === 0 && barInSec % 2 === 0) {
        drum.kick(t, 0.5);
      }

      const root = song.bass[bar] + (song.leadFromStart && i % 8 >= 4 ? 7 : 0);
      if (drums) {
        if (i % 4 === 2) tone(mf(root), t, SIXTEENTH * 1.7, { type: "sawtooth", vol: 0.22, dest: bgGain, cutoff: 1400, cutoffEnd: 250, q: 6 });
        if (i % 4 === 3 && section === 3) tone(mf(root + 12), t, SIXTEENTH * 0.9, { type: "sawtooth", vol: 0.12, dest: bgGain, cutoff: 1800, cutoffEnd: 300, q: 6 });
        tone(mf(root - 12), t, SIXTEENTH * 0.9, { type: "sine", vol: i % 4 === 2 ? 0.3 : 0, dest: bgGain });
      }

      const arpCut = section === 0 ? 700 + barInSec * 450 : section === 2 ? 1500 : 3800;
      tone(mf(song.arp[bar][ARP_PAT[i]]), t, SIXTEENTH * 0.9, { type: song.leadFromStart ? "triangle" : "square", vol: section === 2 ? 0.035 : 0.045, dest: bgGain, cutoff: arpCut, q: 3, send: 0.35 });

      if (i === 0 && section > 0) {
        song.pad[bar].forEach((m) => [-12, 12].forEach((dt) =>
          tone(mf(m), t, BAR * 0.98, { type: "sawtooth", vol: section === 2 ? 0.035 : 0.022, dest: padBus, detune: dt, cutoff: section === 2 ? 1100 : 2000, attack: section === 2 ? 0.4 : 0.03 })));
      }

      if ((section === 0 && song.leadFromStart) || section === 1 || section === 3 || (section === 2 && barInSec < 7)) {
        const li = s % song.lead.length, m = song.lead[li];
        if (m != null) {
          const dur = SIXTEENTH * song.leadLengths[li] * 0.92;
          const shift = section === 2 ? -12 : 0;
          tone(mf(m + shift), t, dur, { type: "square", vol: 0.055, dest: bgGain, cutoff: 3200, send: 0.3 });
          tone(mf(m + shift), t, dur, { type: "sawtooth", vol: 0.035, dest: bgGain, detune: 9, cutoff: 3200, send: 0.2 });
          if (section === 3) tone(mf(m + 12), t, dur, { type: "triangle", vol: 0.05, dest: bgGain, send: 0.3 });
        }
      }
    }
    function schedule() {
      if (!playing || !isActive()) return;
      while (nextTime < ctx.currentTime + 0.2) {
        playStep(step, nextTime);
        nextTime += stepDuration();
        step = (step + 1) % (BARS * 16);
      }
    }
    function start() {
      if (!ensure() || playing) return;
      playing = true;
      clearInterval(intervalId);
      nextTime = ctx.currentTime + 0.08;
      delayNode.delayTime.setValueAtTime(stepDuration() * 3, ctx.currentTime);
      padBus.gain.cancelScheduledValues(ctx.currentTime);
      padBus.gain.setValueAtTime(1, ctx.currentTime);
      bgGain.gain.cancelScheduledValues(ctx.currentTime);
      bgGain.gain.setTargetAtTime(0.32, ctx.currentTime, 0.5);
      intervalId = setInterval(schedule, 50);
      schedule();
    }
    function stop() {
      if (!playing) return;
      playing = false;
      clearInterval(intervalId);
      bgGain.gain.cancelScheduledValues(ctx.currentTime);
      bgGain.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
      for (const [source, gain] of musicVoices) {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.01);
      }
      musicVoices.clear();
    }
    function sync() { (wanted && enabled && isActive()) ? start() : stop(); }

    const sfx = {
      correct() { const t = ctx.currentTime; [72, 76, 79, 84].forEach((m, k) => tone(mf(m), t + k * 0.08, 0.25, { type: "square", vol: 0.18 })); tone(mf(88), t + 0.32, 0.5, { type: "triangle", vol: 0.25 }); },
      wrong() { const t = ctx.currentTime; tone(220, t, 0.25, { type: "sawtooth", vol: 0.18, slideTo: 150 }); tone(160, t + 0.25, 0.45, { type: "sawtooth", vol: 0.18, slideTo: 70 }); },
      tick() { tone(1200, ctx.currentTime, 0.06, { type: "square", vol: 0.08 }); },
      timeup() { const t = ctx.currentTime; [0, 0.18, 0.36].forEach((d) => tone(330, t + d, 0.14, { type: "square", vol: 0.15 })); tone(220, t + 0.54, 0.5, { type: "square", vol: 0.15 }); },
      whoosh() { const t = ctx.currentTime; tone(200, t, 0.35, { type: "triangle", vol: 0.2, slideTo: 1200 }); noise(t, 0.35, 0.15, master, 3000); },
      fanfare() { const t = ctx.currentTime; [[67, 0], [67, 0.15], [67, 0.3], [72, 0.45]].forEach(([m, d]) => tone(mf(m), t + d, d === 0.45 ? 0.9 : 0.12, { type: "square", vol: 0.18 })); [76, 79, 84].forEach((m) => tone(mf(m), t + 0.45, 0.9, { type: "triangle", vol: 0.12 })); },
      launch() {
        const t = ctx.currentTime;
        tone(600 + Math.random() * 300, t, 0.55, { type: "sine", vol: 0.05, slideTo: 2200 });
        noise(t, 0.5, 0.06, master, 3000, { freqEnd: 7000, attack: 0.3 });
      },
      boom() {
        const t = ctx.currentTime;
        noise(t, 1.1, 0.55, master, 1200, { type: "lowpass", freqEnd: 90 });
        tone(90, t, 0.4, { type: "sine", vol: 0.4, slideTo: 35 });
        for (let k = 0; k < 14; k++) noise(t + 0.25 + Math.random() * 0.8, 0.03, 0.05 + Math.random() * 0.06, master, 5000);
      },
    };

    return {
      ensure,
      selectQuestion(number) {
        const nextSong = number > HALFWAY ? 1 : 0;
        if (nextSong === songIndex) return;
        stop();
        songIndex = nextSong;
        step = 0;
      },
      setActive(value) {
        active = value;
        if (ctx) master.gain.setValueAtTime(isActive() ? 0.9 : 0, ctx.currentTime);
        if (value) { if (ctx) sync(); }
        else {
          stop();
          if (ctx && ctx.state !== "suspended" && ctx.state !== "closed") {
            ctx.suspend().catch((error) => console.error("Kunne ikke sette lyden på pause.", error));
          }
        }
      },
      reset() { stop(); enabled = true; wanted = false; step = 0; },
      play(name) { if (!ensure()) return false; sfx[name](); return true; },
      want(v) { wanted = v; if (ctx) sync(); },
      toggle() { enabled = !enabled; ensure(); sync(); return enabled; },
      get enabled() { return enabled; },
      get active() { return isActive(); },
      get songName() { return SONGS[songIndex].name; },
    };
  })();

  // ---------------------------------------------------------------- konfetti + fyrverkeri
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const Confetti = (() => {
    const cv = $("#confetti"), cx = cv.getContext("2d");
    let parts = [], raf = 0, last = 0;
    const colors = ["#facc15", "#f472b6", "#60a5fa", "#34d399", "#f97316", "#a78bfa", "#f87171", "#fff"];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const dpr = () => window.devicePixelRatio || 1;
    function resize() { cv.width = innerWidth * dpr(); cv.height = innerHeight * dpr(); }
    addEventListener("resize", resize); resize();
    const kick = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
    const confettiPiece = (x, y, vx, vy) => ({ k: "c", x, y, vx, vy, r: rnd(6, 14) * dpr(), a: rnd(0, 6), va: rnd(-0.2, 0.2), c: pick(colors), life: 0, max: 420 });

    function burst(n = 120) {
      const W = cv.width, H = cv.height;
      for (let i = 0; i < n; i++) parts.push(confettiPiece(W * rnd(0.2, 0.8), H * 0.55, rnd(-0.5, 0.5) * W * 0.03, -rnd(0.01, 0.045) * H));
      kick();
    }
    function cannon(side, n = 60) {
      const W = cv.width, H = cv.height, dir = side === "l" ? 1 : -1;
      for (let i = 0; i < n; i++) {
        const ang = rnd(50, 78) * Math.PI / 180, sp = rnd(0.022, 0.042) * H;
        parts.push(confettiPiece(side === "l" ? 0 : W, H, dir * Math.cos(ang) * sp, -Math.sin(ang) * sp));
      }
      kick();
    }
    function rocket(delay = 0) {
      setTimeout(() => {
        const W = cv.width, H = cv.height, g = H * 0.0009;
        const ty = H * rnd(0.1, 0.38);
        parts.push({ k: "r", x: W * rnd(0.12, 0.88), y: H, vx: rnd(-1, 1) * W * 0.0015, vy: -Math.sqrt(2 * g * (H - ty)), c: pick(colors), life: 0, max: 400 });
        Sound.play("launch");
        kick();
      }, delay);
    }
    function explode(p) {
      const H = cv.height, kind = pick(["peony", "ring", "willow", "heart", "double", "peony"]);
      const c1 = pick(colors), c2 = pick(colors);
      const n = kind === "ring" || kind === "heart" ? 70 : 110, sp = H * 0.011;
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2;
        let vx, vy;
        if (kind === "ring") { vx = Math.cos(ang) * sp; vy = Math.sin(ang) * sp * 0.7; }
        else if (kind === "heart") {
          vx = (16 * Math.pow(Math.sin(ang), 3)) / 16 * sp;
          vy = -(13 * Math.cos(ang) - 5 * Math.cos(2 * ang) - 2 * Math.cos(3 * ang) - Math.cos(4 * ang)) / 16 * sp;
        } else { const r = Math.cbrt(Math.random()) * sp * (kind === "willow" ? 0.8 : 1.1), a2 = Math.random() * Math.PI * 2; vx = Math.cos(a2) * r; vy = Math.sin(a2) * r; }
        const willow = kind === "willow";
        parts.push({ k: "s", x: p.x, y: p.y, vx, vy, c: willow ? "#fde68a" : kind === "double" && i % 2 ? c2 : c1, life: 0,
          max: willow ? rnd(100, 140) : rnd(55, 85), drag: willow ? 0.965 : 0.95, gm: willow ? 0.45 : 0.25, r: rnd(1.8, 3) * dpr(), tw: Math.random() < 0.35 });
      }
      parts.push({ k: "f", x: p.x, y: p.y, c: c1, life: 0, max: 10 });
      Sound.play("boom");
    }

    function frame(now) {
      const dt = last ? Math.min(3, (now - last) / 16.67) : 1;
      last = now;
      const W = cv.width, H = cv.height, g = H * 0.0009;
      cx.globalCompositeOperation = "destination-out";
      cx.fillStyle = "rgba(0,0,0,0.3)";
      cx.fillRect(0, 0, W, H);
      const born = [];
      for (const p of parts) {
        p.life += dt;
        if (p.k === "c") {
          p.vy += g * dt; p.vx *= Math.pow(0.99, dt); p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
          cx.globalCompositeOperation = "source-over";
          cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); cx.restore();
        } else if (p.k === "r") {
          p.vy += g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          cx.globalCompositeOperation = "lighter";
          cx.fillStyle = "#fff7cc"; cx.beginPath(); cx.arc(p.x, p.y, 3 * dpr(), 0, 7); cx.fill();
          born.push({ k: "s", x: p.x + rnd(-2, 2), y: p.y, vx: rnd(-0.6, 0.6), vy: rnd(0.5, 2), c: "#fbbf24", life: 0, max: rnd(15, 25), drag: 0.9, gm: 0.1, r: 1.6 * dpr(), tw: false });
          if (p.vy > -H * 0.0025) { p.life = p.max; explode(p); }
        } else if (p.k === "s") {
          const d = Math.pow(p.drag, dt);
          p.vx *= d; p.vy = p.vy * d + g * p.gm * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          let alpha = Math.max(0, 1 - p.life / p.max);
          if (p.tw && p.life > p.max * 0.45 && Math.random() < 0.5) alpha *= 0.15;
          cx.globalCompositeOperation = "lighter";
          cx.globalAlpha = alpha; cx.fillStyle = p.c;
          cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill();
          cx.globalAlpha = 1;
        } else if (p.k === "f") {
          const rad = H * 0.25 * (p.life / p.max);
          const gr = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad + 1);
          gr.addColorStop(0, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
          cx.globalCompositeOperation = "lighter"; cx.fillStyle = gr; cx.fillRect(p.x - rad, p.y - rad, rad * 2, rad * 2);
        }
      }
      cx.globalCompositeOperation = "source-over";
      parts = parts.filter((p) => p.life < p.max && p.y < H + 60).concat(born);
      raf = parts.length ? requestAnimationFrame(frame) : 0;
      if (!raf) cx.clearRect(0, 0, W, H);
    }

    function cheer(text, sub) {
      const old = $(".cheer"); if (old) old.remove();
      const el = document.createElement("div");
      el.className = "cheer";
      el.innerHTML = `<div>${text}${sub ? `<small>${sub}</small>` : ""}</div>`;
      document.body.appendChild(el);
      const fl = document.createElement("div");
      fl.className = "flash";
      document.body.appendChild(fl);
      setTimeout(() => fl.remove(), 600);
      setTimeout(() => el.remove(), 1700);
    }
    function celebrate(streak = 1) {
      cheer(pick(["RIKTIG!", "RÅTT!", "MÅÅÅL!", "KONGE!", "LEGENDER!", "BOOM!"]), streak >= 2 ? `🔥 ${streak} på rad! 🔥` : "");
      cannon("l"); cannon("r");
      const n = 3 + Math.min(streak - 1, 4);
      for (let i = 0; i < n; i++) rocket(150 + i * 260 + Math.random() * 120);
    }
    function finale() {
      cannon("l", 90); cannon("r", 90); burst(200);
      for (let i = 0; i < 14; i++) rocket(i * 330 + Math.random() * 200);
      setTimeout(() => { cannon("l", 80); cannon("r", 80); }, 2200);
    }
    return { burst, celebrate, finale };
  })();

  // ---------------------------------------------------------------- nedtelling
  let timer = null, pausedTimer = null;
  let quizPaused = false, resumeSpotifyOnUnpause = false;
  function createTimer(seconds, { autostart = true, onDone } = {}) {
    const C = 2 * Math.PI * 45;
    const el = document.createElement("div");
    el.className = "timer paused";
    el.innerHTML = `<svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="45"/><circle class="fg" cx="50" cy="50" r="45" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg><div class="sec">${seconds}</div>`;
    const fg = $(".fg", el), sec = $(".sec", el);
    const t = { el, left: seconds, running: false, done: false, last: performance.now(), raf: 0, lastShown: seconds };
    function draw() {
      fg.setAttribute("stroke-dashoffset", String(C * (1 - t.left / seconds)));
      const s = Math.ceil(t.left);
      if (s !== t.lastShown) {
        t.lastShown = s;
        if (s <= 5 && s > 0) Sound.play("tick");
      }
      if (!t.done) sec.textContent = s;
      el.classList.toggle("low", t.left <= 5);
    }
    function loop(now) {
      if (!t.running) return;
      t.left = Math.max(0, t.left - Math.max(0, now - t.last) / 1000);
      t.last = now;
      draw();
      if (t.left <= 0) {
        t.running = false; t.done = true;
        el.classList.add("done"); el.classList.remove("paused"); sec.textContent = "Tid!";
        if (onDone) onDone();
        else { Sound.play("timeup"); updateNext(); }
        return;
      }
      t.raf = requestAnimationFrame(loop);
    }
    t.start = () => { if (t.running || t.done || !Sound.active) return; t.running = true; t.last = performance.now(); el.classList.remove("paused"); t.raf = requestAnimationFrame(loop); };
    t.pause = () => { t.running = false; cancelAnimationFrame(t.raf); if (!t.done) el.classList.add("paused"); };
    t.stop = () => { t.running = false; cancelAnimationFrame(t.raf); };
    el.addEventListener("click", () => {
      pausedTimer = null;
      if (t.running) t.pause(); else t.start();
    });
    draw();
    if (autostart) t.start();
    return t;
  }

  // ---------------------------------------------------------------- Spotify
  let spotify = null, spotifyUri = null, pendingUri = null, onSpotifyPlay = null, spotifyPlaying = false, spotifyPaused = true;
  window.onSpotifyIframeApiReady = (API) => {
    const first = steps.find((s) => s.q && s.q.type === "music");
    const uri = pendingUri || (first ? "spotify:track:" + first.q.track : undefined);
    API.createController($("#spotifyEmbed"), { uri, width: "100%", height: 80 }, (c) => {
      spotify = c; spotifyUri = uri;
      c.addListener("playback_update", (e) => {
        spotifyPaused = e.data.isPaused;
        const isPlaying = !spotifyPaused && !e.data.isBuffering;
        const stage = $(".music-stage");
        if (!spotifyPaused && (!Sound.active || !stage)) { spotifyPause(); return; }
        const started = isPlaying && !spotifyPlaying;
        spotifyPlaying = isPlaying;
        document.body.classList.toggle("sp-playing", isPlaying);
        if (stage) stage.classList.toggle("playing", isPlaying);
        const btn = $(".play-btn");
        if (btn) btn.textContent = e.data.isPaused ? "▶" : "⏸";
        if (isPlaying && onSpotifyPlay) { const f = onSpotifyPlay; onSpotifyPlay = null; f(); }
        if (started && pausedTimer && pausedTimer === timer) { pausedTimer = null; timer.start(); }
      });
      if (pendingUri && pendingUri !== spotifyUri) { c.loadUri(pendingUri); spotifyUri = pendingUri; }
    });
  };
  function spotifyLoad(track) {
    const uri = "spotify:track:" + track;
    pendingUri = uri;
    if (spotify && spotifyUri !== uri) { spotify.loadUri(uri); spotifyUri = uri; }
  }
  function spotifyPause() {
    if (spotify) {
      try { spotify.pause(); }
      catch (error) { console.error("Kunne ikke sette Spotify på pause.", error); }
    }
  }

  // ---------------------------------------------------------------- pause og skjermlås
  const isQuizActive = () => document.visibilityState === "visible" && !quizPaused && steps[state.pos].kind !== "break";
  let wakeLock = null;
  async function keepAwake() {
    try { if ("wakeLock" in navigator && Sound.active) wakeLock = await navigator.wakeLock.request("screen"); }
    catch (error) { console.warn("Kunne ikke holde skjermen våken.", error); }
  }
  function pauseApp() {
    if (timer && timer.running) pausedTimer = timer;
    if (timer) timer.pause();
    Sound.setActive(false);
    if (!spotifyPaused) spotifyPause();
    if (wakeLock) {
      const lock = wakeLock;
      wakeLock = null;
      lock.release().catch((error) => console.warn("Kunne ikke frigjøre skjermlåsen.", error));
    }
  }
  function resumeApp() {
    Sound.setActive(isQuizActive());
    if (!Sound.active) return;
    if (pausedTimer && pausedTimer === timer && steps[state.pos].q?.type !== "music") { pausedTimer.start(); pausedTimer = null; }
    if (state.pos > 0) keepAwake();
  }
  function clearQuizPause() {
    quizPaused = false;
    resumeSpotifyOnUnpause = false;
    const dialog = $(".pause-dialog");
    if (dialog) { dialog.close(); dialog.remove(); }
  }
  function resumeQuiz() {
    if (!quizPaused) return;
    const resumeMusic = resumeSpotifyOnUnpause;
    clearQuizPause();
    resumeApp();
    if (!Sound.active) return;
    if (resumeMusic && spotify) {
      spotifyPlaying = false;
      try { spotify.resume(); }
      catch (error) { console.error("Kunne ikke fortsette Spotify-avspillingen.", error); }
    } else if (pausedTimer && pausedTimer === timer) {
      pausedTimer.start();
      pausedTimer = null;
    }
  }
  function pauseQuiz() {
    if (quizPaused || steps[state.pos].kind === "start" || steps[state.pos].kind === "break") return;
    quizPaused = true;
    resumeSpotifyOnUnpause = document.body.classList.contains("music-mode") && !spotifyPaused;
    pauseApp();
    const dialog = document.createElement("dialog");
    dialog.className = "pause-dialog";
    dialog.setAttribute("aria-labelledby", "pauseTitle");
    dialog.innerHTML = `
      <h2 class="title" id="pauseTitle">Pause ⏸</h2>
      <p class="subtitle">Lyd og nedtelling er satt på pause.</p>
      <button class="btn-big" id="resumeQuiz">Fortsett quizen ▶</button>`;
    dialog.addEventListener("cancel", (event) => { event.preventDefault(); resumeQuiz(); });
    document.body.appendChild(dialog);
    $("#resumeQuiz", dialog).onclick = resumeQuiz;
    dialog.showModal();
  }
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" ? resumeApp() : pauseApp());
  addEventListener("pagehide", pauseApp);
  addEventListener("pageshow", (event) => {
    if (event.persisted) { state = fresh(); go(0); }
    resumeApp();
  });

  // ---------------------------------------------------------------- navigasjon
  function cleanup() {
    clearQuizPause();
    const c = $(".cheer"); if (c) c.remove();
    if (timer) { timer.stop(); timer = null; }
    pausedTimer = null;
    onSpotifyPlay = null;
    if (document.body.classList.contains("music-mode")) spotifyPause();
    document.body.classList.remove("music-mode", "music-revealed", "sp-playing");
    $("#btnNext").classList.remove("pulse");
    const m = $(".menu"); if (m) m.remove();
  }
  function go(pos) {
    const leavingBreak = steps[state.pos].kind === "break";
    cleanup();
    state.pos = Math.max(0, Math.min(steps.length - 1, pos));
    render();
    if (leavingBreak && state.pos > 0) keepAwake();
  }
  function canGoNext() {
    const st = steps[state.pos];
    return st.kind !== "q" || st.key in state.answers || (state.guesses[st.key] || []).length > 0 || !!timer?.done;
  }
  function updateNext() { $("#btnNext").hidden = !canGoNext(); }
  const next = () => { if (canGoNext()) go(state.pos + 1); };
  const back = () => go(state.pos - 1);

  function updateScore(bump) {
    $("#scoreNum").textContent = score();
    if (bump) { const s = $("#score"); s.classList.remove("bump"); void s.offsetWidth; s.classList.add("bump"); }
  }

  function render() {
    const st = steps[state.pos];
    Sound.selectQuestion(st.n);
    Sound.setActive(isQuizActive());
    const inQuiz = st.kind !== "start";
    $("#topbar").hidden = !inQuiz;
    $("#controls").hidden = !inQuiz;
    $("#btnSound").textContent = Sound.enabled ? "🔊" : "🔇";
    $("#btnSound").title = Sound.songName;
    $("#btnPause").disabled = st.kind === "break";
    updateScore();
    const round = st.round;
    document.documentElement.style.setProperty("--round", round ? round.color : "#6366f1");
    $("#roundBadge").textContent = round ? `${round.emoji} ${round.name}` : "🎉 Elias 9 år";
    $("#progress").textContent = st.kind === "q" ? `Spørsmål ${st.n} av ${TOTAL}` : "";
    screen.innerHTML = "";
    ({ start: renderStart, round: renderRound, q: renderQuestion, break: renderBreak, end: renderEnd })[st.kind](st);
    updateNext();
  }

  function renderStart() {
    Sound.reset();
    screen.innerHTML = `
      <div class="center">
        <div class="big-emoji">🎂</div>
        <h1 class="title">Elias 9 år!</h1>
        <p class="subtitle">Den store bursdagsquizen ⚽ ⛏️ ⚡ 🦆</p>
        <div class="row">
          <button class="btn-big" id="go">Start quizen ▶</button>
          <button class="btn-big secondary" id="soundCheck">🔊 Test TV-lyden</button>
        </div>
        <p class="hint" id="soundCheckStatus" role="status" hidden></p>
        <p class="hint">Tips: Snu iPhonen på tvers og velg <b>Skjermspeiling</b> i Kontrollsenter for å vise quizen på TV-en. Lyden følger med til TV-en.</p>
      </div>`;
    $("#soundCheck").onclick = () => {
      const played = Sound.play("correct");
      const status = $("#soundCheckStatus");
      status.textContent = played
        ? "Lytt etter en kort testlyd. Juster volumet på iPhone eller TV. Dette tester quiz-lyden, ikke Spotify."
        : "Kunne ikke spille testlyden. Prøv å åpne quizen i Safari på nytt.";
      status.hidden = false;
    };
    $("#go").onclick = () => {
      Sound.ensure();
      keepAwake();
      state = fresh();
      go(1);
    };
  }

  function renderRound(st) {
    Sound.want(true);
    Sound.play("whoosh");
    const r = st.round;
    screen.innerHTML = `
      <div class="center round-card">
        <div class="num">Runde ${st.ri + 1} av ${QUIZ.rounds.length}</div>
        <div class="big-emoji">${r.emoji}</div>
        <h2>${r.name}</h2>
        ${r.intro ? `<p class="subtitle">${r.intro}</p>` : `<p class="subtitle">${r.questions.length} spørsmål</p>`}
        <button class="btn-big" id="go">Kjør! ▶</button>
      </div>`;
    $("#go").onclick = next;
  }

  function renderBreak() {
    Sound.want(false);
    pauseApp();
    screen.innerHTML = `
      <div class="center">
        <div class="big-emoji">💪</div>
        <h2 class="title">Halvveis!</h2>
        <p class="subtitle">Laget har <strong>${score()} poeng</strong>! ⭐</p>
        <p class="subtitle">Ta en vannpause eller strekk på beina.</p>
        <button class="btn-big" id="go">Start andre halvdel ▶</button>
        <p class="hint">Neste: spørsmål ${HALFWAY + 1} av ${TOTAL}. Lyd og nedtelling venter til dere er klare.</p>
      </div>`;
    $("#go").onclick = next;
  }

  function renderQuestion(st) {
    const q = st.q, type = q.type || "text";
    const answered = st.key in state.answers;
    const guesses = state.guesses[st.key] || [];
    const order = shuffledOrder(st.key, q.a.length);
    const wrap = document.createElement("div");
    wrap.className = `question ${type === "text" ? "no-media" : "has-media"}${answered ? " answered" : ""}`;
    wrap.innerHTML = `<h2 class="qtext">${q.q}</h2><p class="fact" role="status" hidden></p>`;

    const seconds = (QUIZ.timers && QUIZ.timers[type]) || 30;
    let slot;
    if (type === "text") {
      slot = document.createElement("div"); slot.className = "timer-area";
      wrap.appendChild(slot);
      if (!answered) { timer = createTimer(seconds, { autostart: false }); slot.appendChild(timer.el); }
    } else {
      slot = document.createElement("div"); slot.className = "media";
      wrap.appendChild(slot);
      if (type === "image") renderImage(q, slot, answered, seconds, guesses.filter((g) => g !== 0).length);
      if (type === "music") renderMusic(q, slot, answered, seconds);
    }

    const answersEl = document.createElement("div");
    answersEl.className = "answers";
    order.forEach((orig, pos) => {
      const b = document.createElement("button");
      b.className = "ans";
      b.innerHTML = `<span class="shape">${SHAPES[pos]}</span><span>${q.a[orig]}</span>`;
      b.dataset.orig = orig;
      if (!answered && guesses.includes(orig)) { b.disabled = true; b.classList.add("wrong"); }
      b.onclick = () => choose(st, orig, wrap, slot);
      answersEl.appendChild(b);
    });
    wrap.appendChild(answersEl);
    screen.appendChild(wrap);
    if (type === "memory") renderMemory(st, wrap, slot, answered, seconds);
    if (answered) showResult(st, state.answers[st.key], wrap, slot, false);
    else if (guesses.length) showFeedback(wrap, "Ikke helt! Se litt mer av bildet og prøv igjen.");
    Sound.want(type !== "music");
    if (!answered && type !== "music" && timer) timer.start();
  }

  function renderMemory(st, wrap, slot, answered, seconds) {
    const q = st.q, answers = $(".answers", wrap);
    wrap.classList.add("memory-question");
    const stage = document.createElement("div");
    stage.className = "memory-stage";
    stage.innerHTML = `<div class="memory-status"><span role="status"></span></div><div class="memory-grid" role="group" aria-label="Ikoner i huskeleken"></div>`;
    slot.appendChild(stage);
    const status = $(".memory-status", stage), message = $("span", status), grid = $(".memory-grid", stage);

    function drawItems(phase) {
      grid.replaceChildren();
      q.items.forEach((item) => {
        const missing = item.label === q.a[0], hidden = phase === "guess" && missing;
        const card = document.createElement("div");
        card.className = "memory-card";
        if (hidden) card.classList.add("missing");
        if (phase === "result" && missing) card.classList.add("revealed");
        card.setAttribute("role", "img");
        card.setAttribute("aria-label", hidden ? "Spørsmålstegn" : item.label);
        card.textContent = hidden ? "?" : item.icon;
        grid.appendChild(card);
      });
    }
    function askQuestion() {
      state.memoryReady[st.key] = true;
      wrap.classList.remove("memory-study");
      $(".qtext", wrap).textContent = q.q;
      answers.hidden = false;
      answers.querySelectorAll(".ans").forEach((b) => { b.disabled = false; });
      drawItems("guess");
      message.textContent = "Velg riktig svar.";
      if (timer) { timer.stop(); timer.el.remove(); }
      timer = createTimer(seconds);
      status.appendChild(timer.el);
    }
    slot.revealAll = () => { drawItems("result"); message.textContent = "Dette ikonet forsvant!"; };
    if (answered) {
      slot.revealAll();
    } else if (state.memoryReady[st.key]) {
      askQuestion();
    } else {
      wrap.classList.add("memory-study");
      $(".qtext", wrap).textContent = "Husk ikonene!";
      answers.hidden = true;
      answers.querySelectorAll(".ans").forEach((b) => { b.disabled = true; });
      drawItems("study");
      message.textContent = "Se godt etter!";
      timer = createTimer(MEMORY_SECONDS, { autostart: false, onDone: askQuestion });
      status.appendChild(timer.el);
    }
  }

  function renderImage(q, slot, answered, seconds, wrongGuesses) {
    const zooms = [10, 8, 6, 4, 1];
    const filters = ["grayscale(1) contrast(1.3) blur(1px)", "grayscale(.8)", "grayscale(.4)", "none", "none"];
    let level = answered || q.fullImage ? zooms.length - 1 : Math.min(wrongGuesses, zooms.length - 2);
    const box = document.createElement("div");
    box.className = "zoombox";
    const img = document.createElement("img");
    img.src = q.img; img.alt = "";
    img.referrerPolicy = "no-referrer";
    img.addEventListener("error", () => {
      console.error("Bildet kunne ikke lastes:", q.img);
      const error = document.createElement("p");
      error.className = "image-error";
      error.textContent = "Bildet kunne ikke lastes. Gå videre til neste spørsmål.";
      box.replaceChildren(error);
    }, { once: true });
    if (q.pixelated) img.classList.add("pixelated");
    const [fx, fy] = q.focus || [50, 50];
    img.style.transformOrigin = `${fx}% ${fy}%`;
    const apply = () => {
      img.style.transform = `scale(${zooms[level]})`;
      img.style.filter = filters[level];
    };
    apply();
    box.appendChild(img);
    slot.appendChild(box);
    slot.revealHint = () => { level = Math.min(level + 1, zooms.length - 2); apply(); };
    slot.revealAll = () => { level = zooms.length - 1; apply(); };
    if (!answered) { timer = createTimer(seconds, { autostart: false }); slot.appendChild(timer.el); }
  }

  function renderMusic(q, slot, answered, seconds) {
    document.body.classList.add("music-mode");
    if (answered) document.body.classList.add("music-revealed");
    spotifyLoad(q.track);
    const stage = document.createElement("div");
    stage.className = "music-stage";
    stage.innerHTML = `<button class="play-btn">▶</button><div class="eq"><span></span><span></span><span></span><span></span><span></span></div>`;
    slot.appendChild(stage);
    let started = false;
    const startTimer = () => {
      if (started || answered) return;
      started = true;
      if (q.start && spotify) spotify.seek(q.start);
      if (timer) timer.start();
    };
    if (!answered) { timer = createTimer(seconds, { autostart: false }); slot.appendChild(timer.el); onSpotifyPlay = startTimer; }
    $(".play-btn", stage).onclick = () => {
      Sound.ensure();
      if (!spotify) { alert("Spotify-spilleren laster fortsatt – prøv igjen om et øyeblikk."); return; }
      spotify.togglePlay();
    };
  }

  function choose(st, orig, wrap, slot) {
    if (st.key in state.answers) return;
    if (st.q.type === "memory" && !state.memoryReady[st.key]) return;
    if (isZoomQuestion(st.q)) {
      const guesses = state.guesses[st.key] || (state.guesses[st.key] = []);
      if (guesses.includes(orig)) return;
      guesses.push(orig);
      if (orig !== 0) {
        const button = $(`.ans[data-orig="${orig}"]`, wrap);
        button.disabled = true;
        button.classList.add("wrong");
        slot.revealHint();
        showFeedback(wrap, "Ikke helt! Se litt mer av bildet og prøv igjen.");
        Sound.play("wrong");
        updateNext();
        return;
      }
    }
    state.answers[st.key] = orig;
    if (timer) { timer.stop(); timer.el.remove(); timer = null; }
    onSpotifyPlay = null;
    showResult(st, orig, wrap, slot, true);
    updateNext();
  }

  function showFeedback(wrap, text) {
    const feedback = $(".fact", wrap);
    feedback.textContent = text;
    feedback.hidden = !text;
  }

  function showResult(st, orig, wrap, slot, live) {
    const q = st.q;
    wrap.classList.add("answered");
    wrap.querySelectorAll(".ans").forEach((b) => {
      const o = +b.dataset.orig;
      b.disabled = true;
      b.classList.remove("correct", "wrong", "dim");
      if (o === 0) b.classList.add("correct");
      else if (o === orig) b.classList.add("wrong");
      else b.classList.add("dim");
    });
    if (slot.revealAll) slot.revealAll();
    if (q.type === "music") document.body.classList.add("music-revealed");
    const ok = orig === 0;
    const msg = live ? (ok ? pick(["Riktig! 🎉", "Rått! 🔥", "Kjempebra! ⭐", "Mååål! ⚽", "Rett svar! 💎"]) : "Nesten! 😅") : "";
    const text = [msg, q.fact].filter(Boolean).join(" ");
    showFeedback(wrap, text);
    if (live) {
      if (ok) { Sound.play("correct"); Confetti.celebrate(streakAt(state.pos)); updateScore(true); }
      else Sound.play("wrong");
    }
    $("#btnNext").classList.add("pulse");
  }
  function streakAt(pos) {
    let n = 0;
    for (let p = pos; p > 0; p--) {
      const s = steps[p];
      if (s.kind !== "q") continue;
      if (state.answers[s.key] === 0) n++; else break;
    }
    return n;
  }

  function renderEnd() {
    Sound.want(true);
    const s = score();
    const ratio = s / TOTAL;
    const msg = ratio >= 0.9 ? "Dere er QUIZ-LEGENDER! 🏆" : ratio >= 0.7 ? "Supersterkt lagarbeid! 💪" : ratio >= 0.5 ? "Godt jobba, gutter! 👏" : "Dere er kjempegøye å quizze med! 😄";
    screen.innerHTML = `
      <div class="center">
        <div class="big-emoji">🏆</div>
        <h1 class="title">${s} av ${TOTAL} poeng!</h1>
        <p class="subtitle">${msg}</p>
        <p class="subtitle">🎂 Gratulerer med 9-årsdagen, Elias! 🎂</p>
        <div class="row"><button class="btn-big secondary" id="again">Spill igjen</button></div>
      </div>`;
    $("#again").onclick = () => { if (confirm("Starte quizen på nytt og nullstille poengene?")) { state = fresh(); Sound.reset(); go(1); } };
    Sound.play("fanfare");
    Confetti.finale();
  }

  function openMenu() {
    if ($(".menu")) return $(".menu").remove();
    const st = steps[state.pos];
    const m = document.createElement("div");
    m.className = "menu";
    m.innerHTML = `
      <h2 class="display" style="margin:0">Meny</h2>
      ${st.kind === "q" && st.key in state.answers ? '<button class="btn-big secondary" id="undo">↩ Angre svaret på dette spørsmålet</button>' : ""}
      <div class="jump">${QUIZ.rounds.map((r, i) => `<button style="--round:${r.color}" data-r="${i}">${r.emoji} ${r.name}</button>`).join("")}</div>
      <div class="row">
        <button class="btn-big secondary" id="home">🏠 Startskjerm</button>
        <button class="btn-big" id="close">Lukk</button>
      </div>`;
    document.body.appendChild(m);
    m.querySelectorAll(".jump button").forEach((b) => (b.onclick = () => go(steps.findIndex((s) => s.kind === "round" && s.ri === +b.dataset.r))));
    const undo = $("#undo", m);
    if (undo) undo.onclick = () => { delete state.answers[st.key]; delete state.guesses[st.key]; delete state.memoryReady[st.key]; go(state.pos); };
    $("#home", m).onclick = () => go(0);
    $("#close", m).onclick = () => m.remove();
  }

  $("#btnNext").onclick = next;
  $("#btnBack").onclick = back;
  $("#btnMenu").onclick = openMenu;
  $("#btnPause").onclick = pauseQuiz;
  $("#btnSound").onclick = () => { $("#btnSound").textContent = Sound.toggle() ? "🔊" : "🔇"; };
  document.addEventListener("keydown", (e) => {
    if (quizPaused) {
      if (e.key === "Escape") { e.preventDefault(); resumeQuiz(); }
      return;
    }
    if ($(".menu") || state.pos === 0) return;
    if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); next(); }
    if (e.key === "ArrowLeft") back();
    if (/^[1-4]$/.test(e.key)) { const b = document.querySelectorAll(".ans")[+e.key - 1]; if (b) b.click(); }
  });
  document.addEventListener("gesturestart", (e) => e.preventDefault());

  render();
})();
