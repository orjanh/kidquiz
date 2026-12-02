// Første svaralternativ er alltid det riktige – rekkefølgen blandes automatisk i quizen.
// type: "text" (standard), "image" (bildequiz), "memory" (huskelek) eller "music" (Spotify-låt).
// image: focus = [x%, y%]. Feil svar gir litt mindre zoom og et nytt forsøk.
// image: fullImage = true viser hele bildet og gir bare ett forsøk.
// music: track = Spotify track-ID, start = sekund låten starter på (valgfritt).
// memory: items = [{ icon, label }]. a[0] er navnet på ikonet som forsvinner.
// De andre svaralternativene må ikke finnes i items, ellers kan svaret finnes uten å huske.

const QUIZ = {
  title: "Elias 9 år",
  timers: { text: 30, image: 30, memory: 30, music: 30 },
  rounds: [
    {
      name: "Fotball & FC", emoji: "⚽", color: "#22c55e",
      questions: [
        { q: "Hvor mange spillere har hvert lag på banen i en fotballkamp?", a: ["11", "9", "10", "12"], fact: "Én av de 11 er keeperen." },
        { q: "Hva kalles det når en spiller scorer tre mål i samme kamp?", a: ["Hattrick", "Trippel", "Supermål", "Tre-på-rad"] },
        { q: "Hvor langt er et straffespark fra mållinjen i elleverfotball?", a: ["11 meter", "9 meter", "12 meter", "16 meter"], fact: "Straffemerket er 11 meter fra mållinjen." },
        { q: "Hva heter modusen der du samler spillerkort og bygger drømmelaget ditt?", a: ["Ultimate Team", "Karriere", "Volta", "Clubs"] },
        { q: "Hva betyr det når du får en «walkout» når du åpner en pakke?", a: ["Du har fått en superbra spiller", "Pakken er tom", "Kampen er over", "Du har mistet mynter"], fact: "Da går spilleren ut av tunnelen med fyrverkeri! 🎆" },
        { q: "Haaland scorer 3 mål i hver kamp. Hvor mange mål har han etter 4 kamper?", a: ["12", "7", "10", "15"], fact: "3 + 3 + 3 + 3 = 12 ⚽" },
      ],
    },
    {
      name: "Gaming", emoji: "🎮", color: "#65a30d",
      questions: [
        { q: "Hvilken blokk trenger du for å bygge en Nether-portal?", a: ["Obsidian", "Diamant", "Gull", "Bedrock"], fact: "Vann på en lavakilde gir obsidian." },
        { q: "Hva er den dårligste hakken du kan bruke for å få diamanter?", a: ["Jernhakke", "Steinhakke", "Gullhakke", "Trehakke"], fact: "Gullhakke er rask, men for svak til diamanter! 💎" },
        { q: "Hva bruker du for å temme en ulv i Minecraft?", a: ["Bein", "Gulrøtter", "Frø", "Hvete"], fact: "Når ulven er tam, får den et halsbånd." },
        { q: "I hvilket Roblox-spill er du pirat og spiser magiske frukter for å få krefter?", a: ["Blox Fruits", "Adopt Me!", "Doors", "Piggy"] },
        { q: "I hvilket Roblox-spill må du rømme fra et skummelt hotell med monstre som Seek og Rush?", a: ["Doors", "Piggy", "Rainbow Friends", "Brookhaven"] },
        { q: "Du har 50 Robux. Du kjøper en hatt til 15 og et sverd til 20. Hvor mange Robux har du igjen?", a: ["15", "5", "10", "25"], fact: "15 + 20 = 35, og 50 − 35 = 15 💰" },
      ],
    },
    {
      name: "Huskelek", emoji: "🧩", color: "#a855f7",
      intro: "Husk seks ikoner på åtte sekunder. Ett forsvinner – klarer dere å huske hvilket?",
      questions: [
        {
          type: "memory", q: "Hvilket ikon forsvant?",
          items: [
            { icon: "⚽", label: "Fotball" }, { icon: "💎", label: "Diamant" },
            { icon: "🐶", label: "Hund" }, { icon: "🍕", label: "Pizza" },
            { icon: "🚀", label: "Rakett" }, { icon: "👑", label: "Krone" },
          ],
          a: ["Pizza", "Gitar", "Sommerfugl", "Skateboard"], fact: "Pizzaen forsvant! 🍕",
        },
        {
          type: "memory", q: "Hvilket ikon mangler denne gangen?",
          items: [
            { icon: "🎮", label: "Spillkontroll" }, { icon: "🦆", label: "And" },
            { icon: "🏆", label: "Pokal" }, { icon: "🧱", label: "Murstein" },
            { icon: "⚡", label: "Lyn" }, { icon: "🐱", label: "Katt" },
          ],
          a: ["Pokal", "Medalje", "Ballong", "Gave"], fact: "Pokalen forsvant! 🏆",
        },
      ],
    },
    {
      name: "Pokémon", emoji: "⚡", color: "#eab308",
      questions: [
        { q: "Hva utvikler Pikachu seg til?", a: ["Raichu", "Pichu", "Jolteon", "Charmeleon"], fact: "Pikachu utvikler seg med en Thunder Stone (tordenstein)." },
        { q: "Hvilken Pokémon er nummer 1 i Pokédexen?", a: ["Bulbasaur", "Pikachu", "Mew", "Charmander"] },
        { q: "Hvilken type angrep er supereffektiv mot en ren vann-Pokémon?", a: ["Elektrisk", "Ild", "Vann", "Is"], fact: "Elektriske angrep er supereffektive mot vann." },
        { q: "24 Pokémon-kort deles likt mellom 4 gutter. Hvor mange får hver?", a: ["6", "4", "8", "12"], fact: "24 delt på 4 er 6." },
      ],
    },
    {
      name: "Tegneserier", emoji: "📚", color: "#f97316",
      questions: [
        { q: "Hva heter tyvene som alltid prøver å rane Onkel Skrues pengebinge?", a: ["B-gjengen", "Skurkegjengen", "Tyvegjengen", "Bandittene"] },
        { q: "Hva heter Donald Ducks tre nevøer?", a: ["Ole, Dole og Doffen", "Ole, Dole og Dolly", "Bob, Bobo og Bobby", "Kalle, Palle og Nalle"] },
        { q: "Hva heter Donald Ducks kjæreste?", a: ["Dolly Duck", "Minnie Mus", "Magica fra Tryll", "Besta Duck"] },
        { q: "Hundemannen er en blanding av en hund og en …?", a: ["Politimann", "Brannmann", "Lege", "Postbud"] },
        { q: "Hva slags dyr er Superpus?", a: ["En katt", "En hund", "En rotte", "En fisk"] },
        { q: "Hvem har skrevet og tegnet Hundemannen-bøkene?", a: ["Dav Pilkey", "Jeff Kinney", "Roald Dahl", "J.K. Rowling"], fact: "Han har også laget Kaptein Supertruse." },
      ],
    },
    {
      name: "Bilderunde – hvem er det?", emoji: "🔍", color: "#ec4899",
      intro: "Feil svar gir litt mer av bildet. Prøv igjen til dere finner riktig svar – ett poeng per bilde!",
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
        { type: "image", q: "Hvilken Pokémon er dette?", img: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/448.png", focus: [50, 25], a: ["Lucario", "Riolu", "Greninja", "Zoroark"], fact: "Riolu utvikler seg til Lucario." },
      ],
    },
    {
      name: "Bildeekspertene", emoji: "🧠", color: "#8b5cf6",
      intro: "Hele bildet er synlig, men figurene og detaljene er vanskeligere. Ett forsøk per bilde!",
      questions: [
        { type: "image", fullImage: true, q: "Hva heter denne Minecraft-mobben?", img: "https://minecraft.wiki/images/Breeze_BE1_JE2.webp", a: ["Breeze", "Blaze", "Vex", "Allay"], fact: "Breeze finnes i Trial Chambers og angriper med vind." },
        { type: "image", fullImage: true, q: "Hvilken Pokémon er dette?", img: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/570.png", a: ["Zorua", "Zoroark", "Umbreon", "Absol"], fact: "Zorua kan skape illusjoner og utvikler seg til Zoroark." },
        { type: "image", fullImage: true, q: "Hvem er denne rivalen til Onkel Skrue?", img: "https://upload.wikimedia.org/wikipedia/en/1/12/Flintheart_Glomgold_Duckipedia.png", a: ["Gulbrand Gråstein", "Rikerud", "Onkel Skrue", "Fetter Anton"], fact: "Gulbrand Gråstein prøver stadig å bli rikere enn Onkel Skrue." },
        { type: "image", fullImage: true, q: "Hvilken fotballklubb har dette merket?", img: "https://upload.wikimedia.org/wikipedia/commons/6/67/Borussia_Dortmund_logo.svg", a: ["Borussia Dortmund", "Bayern München", "RB Leipzig", "Bayer Leverkusen"], fact: "Borussia Dortmund spiller i gult og svart." },
        { type: "image", fullImage: true, q: "Hva heter denne gjenstanden i Minecraft?", img: "https://minecraft.wiki/images/Echo_Shard_JE1_BE1.png", a: ["Echo Shard", "Amethyst Shard", "Prismarine Shard", "Netherite Scrap"], fact: "Echo Shards finnes i Ancient Cities og brukes til Recovery Compass.", pixelated: true },
        { type: "image", fullImage: true, q: "Hva heter denne figuren fra Andeby?", img: "https://upload.wikimedia.org/wikipedia/en/2/22/GladstoneGander.jpg", a: ["Fetter Anton", "Fetter Fiffi", "Rikerud", "Fetter Guffen"], fact: "Fetter Anton er Donalds usedvanlig heldige fetter." },
        { type: "image", fullImage: true, q: "Hvilken mystisk Pokémon ser dere?", img: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/201.png", a: ["Unown", "Ditto", "Bronzor", "Duskull"], fact: "Unown finnes i former som ligner bokstaver og tegn." },
        { type: "image", fullImage: true, q: "Hva heter denne heksa fra Andeby?", img: "https://upload.wikimedia.org/wikipedia/en/8/89/Magica_De_Spell.png", a: ["Magica fra Tryll", "Madam Mim", "Besta Duck", "Dolly Duck"], fact: "Magica vil ha Onkel Skrues lykketiøring." },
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
        { type: "music", q: "Hvilken norsk DJ står bak denne remiksen?", track: "3ExrDwHbhBZYurE2AOC1rL", a: ["Kygo", "Alan Walker", "Matoma", "Martin Garrix"], fact: "Kygo har laget remiksen av «Kygo Jo»." },
        { type: "music", q: "Hva heter dette kjente musikkstykket?", track: "5N4ysRnIKVvCxFLtAFabJA", a: ["Morgenstemning", "Dovregubbens hall", "Für Elise", "Ja, vi elsker"], fact: "Edvard Grieg skrev Morgenstemning til Peer Gynt." },
      ],
    },
  ],
};
