// Første svaralternativ er alltid det riktige – rekkefølgen blandes automatisk i quizen.
// type: "text" (standard), "image" (gjett bildet, zoomer ut) eller "music" (Spotify-låt).
// image: focus = [x%, y%] i bildet det zoomes inn på.
// music: track = Spotify track-ID, start = sekund låten starter på (valgfritt).

const QUIZ = {
  title: "Elias 9 år",
  timers: { text: 20, image: 30, music: 30 },
  rounds: [
    {
      name: "Fotball", emoji: "⚽", color: "#22c55e",
      questions: [
        { q: "Hvor mange spillere har hvert lag på banen i en fotballkamp?", a: ["11", "9", "10", "12"], fact: "Én av de 11 er keeperen." },
        { q: "Hva kalles det når en spiller scorer tre mål i samme kamp?", a: ["Hattrick", "Trippel", "Supermål", "Tre-på-rad"] },
                { q: "Hvilken klubb i England spiller Erling Haaland for?", a: ["Manchester City", "Liverpool", "Arsenal", "Manchester United"], fact: "Haaland har drakt nummer 9 🔵" },
                { q: "Hvor lenge varer en vanlig fotballkamp (uten tilleggstid)?", a: ["90 minutter", "60 minutter", "45 minutter", "120 minutter"], fact: "To omganger à 45 minutter ⏱️" },      ],
    },
    {
      name: "Minecraft", emoji: "⛏️", color: "#65a30d",
      questions: [
        { q: "Hvilken blokk trenger du for å bygge en Nether-portal?", a: ["Obsidian", "Diamant", "Gull", "Bedrock"], fact: "Obsidian får du når vann renner over lava." },
        { q: "Hvilket dyr kan du temme ved å gi det bein?", a: ["Ulv", "Katt", "Hest", "Gris"], fact: "En tam ulv får et rødt halsbånd." },
                { q: "Hva er den dårligste hakken du kan bruke for å få diamanter?", a: ["Jernhakke", "Steinhakke", "Gullhakke", "Trehakke"], fact: "Gullhakke er rask, men for svak til diamanter! 💎" },
                { q: "Hva heter sjefen du kjemper mot i The End?", a: ["Ender Dragon", "Wither", "Ghast", "Warden"], fact: "Når dragen er beseiret, får du et drageegg 🥚" },      ],
    },
    {
      name: "EA Sports FC 27", emoji: "🎮", color: "#0ea5e9",
      questions: [
        { q: "Hva het EA Sports FC-spillene før de byttet navn?", a: ["FIFA", "PES", "Football Manager", "eFootball"], fact: "Navnet ble byttet til EA Sports FC i 2023." },
        { q: "Hva heter modusen der du samler spillerkort og bygger drømmelaget ditt?", a: ["Ultimate Team", "Karriere", "Volta", "Clubs"] },
                { q: "Hva er den høyeste ratingen en spiller kan ha?", a: ["99", "100", "95", "90"] },
                { q: "Hva betyr det når du får en «walkout» når du åpner en pakke?", a: ["Du har fått en superbra spiller", "Pakken er tom", "Kampen er over", "Du har mistet mynter"], fact: "Da går spilleren ut av tunnelen med fyrverkeri! 🎆" },      ],
    },
    {
      name: "Roblox", emoji: "🟥", color: "#ef4444",
      questions: [
        { q: "Hva heter pengene i Roblox?", a: ["Robux", "Coins", "V-Bucks", "Emeralds"] },
        { q: "I hvilket Roblox-spill adopterer du og passer på kjæledyr?", a: ["Adopt Me!", "Brookhaven", "Blox Fruits", "Tower of Hell"] },
                { q: "I hvilket Roblox-spill er du pirat og spiser magiske frukter for å få krefter?", a: ["Blox Fruits", "Adopt Me!", "Doors", "Piggy"] },
                { q: "I hvilket Roblox-spill må du rømme fra et skummelt hotell med monstre som Seek og Rush?", a: ["Doors", "Piggy", "Rainbow Friends", "Brookhaven"] },      ],
    },
    {
      name: "Pokémon", emoji: "⚡", color: "#eab308",
      questions: [
        { q: "Hva utvikler Pikachu seg til?", a: ["Raichu", "Pichu", "Jolteon", "Charmeleon"], fact: "Pikachu utvikler seg med en Thunder Stone (tordenstein)." },
        { q: "Hvilken type er Squirtle?", a: ["Vann", "Ild", "Gress", "Elektrisk"] },
                { q: "Hvilken type er sterk mot vann-Pokémon?", a: ["Gress", "Ild", "Stein", "Bakke"], fact: "Elektrisk er også sterk mot vann ⚡💧" },
                { q: "Hvilken Pokémon er nummer 1 i Pokédexen?", a: ["Bulbasaur", "Pikachu", "Mew", "Charmander"] },      ],
    },
    {
      name: "Matte – hoderegning", emoji: "🧮", color: "#a855f7",
      questions: [
        { q: "Haaland scorer 3 mål i hver kamp. Hvor mange mål har han etter 4 kamper?", a: ["12", "7", "10", "15"], fact: "3 + 3 + 3 + 3 = 12 ⚽" },
        { q: "Steve har 64 blokker og bruker halvparten på et hus. Hvor mange har han igjen?", a: ["32", "24", "30", "34"], fact: "64 : 2 = 32 🧱" },
        { q: "Du har 50 Robux. Du kjøper en hatt til 15 og et sverd til 20. Hvor mange Robux har du igjen?", a: ["15", "5", "10", "25"], fact: "15 + 20 = 35, og 50 − 35 = 15 💰" },
                { q: "To fotballag spiller mot hverandre. Hvor mange spillere er på banen til sammen?", a: ["22", "20", "21", "24"], fact: "11 + 11 = 22 ⚽" },
                { q: "Elias fyller 9 år i dag. Hvor gammel er han om 7 år?", a: ["16", "15", "17", "14"], fact: "9 + 7 = 16 🎂" },      ],
    },
    {
      name: "Donald Duck & Andeby", emoji: "🦆", color: "#3b82f6",
      questions: [
        { q: "Hva heter tyvene som alltid prøver å rane Onkel Skrues pengebinge?", a: ["B-gjengen", "Skurkegjengen", "Tyvegjengen", "Bandittene"] },
        { q: "Hva heter oppfinneren i Andeby?", a: ["Petter Smart", "Fetter Anton", "Mikke Mus", "Magica"], fact: "Hjelperen hans heter Lille Hjelper 💡" },
                { q: "Hva heter Donald Ducks tre nevøer?", a: ["Ole, Dole og Doffen", "Ole, Dole og Dolly", "Bob, Bobo og Bobby", "Kalle, Palle og Nalle"] },
                { q: "Hvem er Donalds fetter som alltid har flaks?", a: ["Fetter Anton", "Petter Smart", "Fetter Fiffi", "Onkel Skrue"], fact: "Fetter Anton finner penger på bakken hele tiden 🍀" },      ],
    },
    {
      name: "Hundemannen", emoji: "🐶", color: "#f97316",
      questions: [
        { q: "Hundemannen er en blanding av en hund og en …?", a: ["Politimann", "Brannmann", "Lege", "Postbud"] },
        { q: "Hvem har laget Hundemannen-bøkene?", a: ["Dav Pilkey", "Jeff Kinney", "Roald Dahl", "Carl Barks"],         fact: "Dav Pilkey begynte å tegne Hundemannen da han var gutt! ✏️" },
        { q: "Hva slags dyr er Superpus?", a: ["En katt", "En hund", "En rotte", "En fisk"] },
                { q: "Hundemannen kommer fra en annen bokserie av samme forfatter. Hvilken?", a: ["Kaptein Supertruse", "Dagbok for kidsen", "Harry Potter", "Bamse"] },
      ],
    },
    {
      name: "Bilderunde – hvem er det?", emoji: "🔍", color: "#ec4899",
      intro: "Vi zoomer SUPERLANGT inn – og uten farger! Trykk «Zoom ut» for hint.",
      questions: [
        { type: "image", q: "Hvilken fotballspiller er dette?", img: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Erling_Haaland_France_v_Norway_26_June_26-008.jpg/960px-Erling_Haaland_France_v_Norway_26_June_26-008.jpg", focus: [50, 18], a: ["Erling Haaland", "Martin Ødegaard", "Kevin De Bruyne", "Alexander Sørloth"] },
        { type: "image", q: "Hvilken Minecraft-figur er dette?", img: "https://minecraft.wiki/images/Creeper_JE3_BE1.png", focus: [50, 15], a: ["Creeper", "Zombie", "Slime", "Drowned"], pixelated: true },
        { type: "image", q: "Hvilken Pokémon er dette?", img: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png", focus: [44, 19], a: ["Charizard", "Charmeleon", "Dragonite", "Gyarados"] },
        { type: "image", q: "Hvem fra Andeby er dette?", img: "https://upload.wikimedia.org/wikipedia/en/5/54/Scrooge_McDuck.png", focus: [37, 28], a: ["Onkel Skrue", "Donald Duck", "Fetter Anton", "Petter Smart"] },
        { type: "image", q: "Hvilken Roblox-figur er dette?", img: "https://static.wikia.nocookie.net/roblox/images/7/72/N00b112.png/revision/latest?cb=20160906100830", focus: [49, 22], a: ["Noob", "Bacon Hair", "Builderman", "Guest"], fact: "Den klassiske Roblox-figuren kalles «Noob» 😄" },
        { type: "image", q: "Hvilken fotballspiller er dette?", img: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Cristiano_Ronaldo_Croatia_v_Portugal_2_July_2026-075_%28cropped%29.jpg/960px-Cristiano_Ronaldo_Croatia_v_Portugal_2_July_2026-075_%28cropped%29.jpg", focus: [50, 18], a: ["Cristiano Ronaldo", "Lionel Messi", "Kylian Mbappé", "Neymar"] },
        { type: "image", q: "Hvilken tegneseriefigur er dette?", img: "https://static.wikia.nocookie.net/dog-man/images/7/7f/Dog_man.png/revision/latest?cb=20250808082810", focus: [84, 42], a: ["Hundemannen", "Superpus", "Kaptein Supertruse", "Pluto"] },
        { type: "image", q: "Hvilken Minecraft-figur er dette?", img: "https://minecraft.wiki/images/Enderman_JE3.png", focus: [46, 28], a: ["Enderman", "Wither", "Skjelett", "Herobrine"], pixelated: true },
        { type: "image", q: "Hvilken Pokémon er dette?", img: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png", focus: [44, 52], a: ["Gengar", "Haunter", "Mewtwo", "Snorlax"] },
        { type: "image", q: "Hvem fra Andeby er dette?", img: "https://upload.wikimedia.org/wikipedia/en/0/01/Gyro_Gearloose.png", focus: [47, 17], a: ["Petter Smart", "Fetter Anton", "Onkel Skrue", "Donald Duck"] },
        { type: "image", q: "Hvilken fotballspiller er dette?", img: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Leo_Messi_Argentina_v_Egypt_7_July_2026-1.jpg/960px-Leo_Messi_Argentina_v_Egypt_7_July_2026-1.jpg", focus: [48, 33], a: ["Lionel Messi", "Luka Modrić", "Antoine Griezmann", "Robert Lewandowski"] },
        { type: "image", q: "Hvilken Roblox-skurk er dette?", img: "https://static.wikia.nocookie.net/roblox-piggy-wikia/images/3/3b/Thumbnail_Piggy.png/revision/latest?cb=20221119032452", focus: [30, 20], a: ["Piggy", "Peppa Gris", "Seek", "Blue (Rainbow Friends)"] },
        { type: "image", q: "Hvilken Minecraft-figur er dette?", img: "https://minecraft.wiki/images/Iron_Golem_JE2_BE2.png", focus: [70, 45], a: ["Iron Golem", "Snow Golem", "Ravager", "Warden"], pixelated: true },
      ],
    },
    {
      name: "Musikkrunde", emoji: "🎵", color: "#14b8a6",
      intro: "Trykk ▶ for å spille låten. Lytt godt!",
      questions: [
        { type: "music", q: "Hvilken fotballspiller handler denne låten om?", track: "0hwPOwj3rojFt33NhaxNUy", a: ["Erling Haaland", "Martin Ødegaard", "Lionel Messi", "Cristiano Ronaldo"] },
        { type: "music", q: "Hvilken film er denne sangen fra?", track: "2n5sAzeWh5LqnV9cGBjgGr", a: ["Minecraft-filmen", "Super Mario-filmen", "Lego-filmen", "Pokémon-filmen"], fact: "Jack Black synger – han spiller Steve i filmen. 🐔🔥" },
        { type: "music", q: "Hvem synger denne låten?", track: "3BovdzfaX4jb5KFQwoPfAw", a: ["Michael Jackson", "Elvis Presley", "Justin Bieber", "Bruno Mars"], fact: "Låten heter «Beat It»." },
        { type: "music", q: "Hvilken film er denne låten fra?", track: "1I37Zz2g3hk9eWxaNkj031", a: ["KPop Demon Hunters", "Frost", "Encanto", "Sing"], fact: "«Your Idol» synges av Saja Boys – demon-bandet i filmen." },
        { type: "music", q: "Hvem synger denne? (Han vant Eurovision for Norge!)", track: "3MnAsEBBsEj86d03RgO4EM", a: ["Alexander Rybak", "Kygo", "Alan Walker", "Marcus & Martinus"], fact: "«Fairytale» vant Eurovision i 2009 – og Rybak spiller fiolin! 🎻" },
        { type: "music", q: "Hvilken frukt synges det om i denne låten?", track: "2epbL7s3RFV81K5UhTgZje", a: ["Sitron", "Banan", "Eple", "Appelsin"], fact: "«Lemon Tree» betyr sitrontre 🍋" },
        { type: "music", q: "Hvilket lag heier denne sangen på?", track: "3E5IeN5MqUs16rjvMRlaT1", a: ["Norges fotballandslag", "Brasils fotballandslag", "Manchester City", "Rosenborg"], fact: "«Alt for Norge» med Drillos og Jørn Lande 🇳🇴" },
        { type: "music", q: "Hvilken årstid synges det om i denne låten?", track: "3qYGG3LZrQ18NnNdNHesAK", a: ["Sommer", "Vinter", "Høst", "Vår"], fact: "«Sommer på Ganddal» med Ganddalittane ☀️" },
      ],
    },
  ],
};
