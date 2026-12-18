/* =====================================================================
   THOMAS.EXE  —  CENTRAL CONTENT FILE
   ---------------------------------------------------------------------
   Everything personal on the site lives in this one file.
   Edit the values, save, refresh the browser. That's it.

   How placeholders work
   - P("label") marks something that still needs real content.
     It shows up on the site as a dashed "fill me in" tag.
   - Replace P("Favourite fighter #1") with a plain string,
     e.g. "Fighter Name", and the tag disappears.

   Photos
   - Put image files in /assets/photos/ and write the path,
     e.g. photo: "assets/photos/tokyo-1.jpg"
   - Leave photo: null to show a labelled placeholder frame.

   Private stuff
   - Do NOT put secrets here: this file is public once the site is online.
   ===================================================================== */

const P = (label) => ({ ph: label });

window.THOMAS = {
  /* ---------- Identity ---------- */
  name: "Thomas",
  handle: "thomas.exe",
  tagline: P("One-line description of who you are"),
  location: P("City, Country"),
  birthYear: null, // e.g. 1999 — used for "age" in the boot screen. null = hidden

  /* ---------- Random facts (start menu, desktop, terminal) ---------- */
  facts: [
    P("Random fact about you #1"),
    P("Random fact about you #2"),
    P("Random fact about you #3"),
    P("Random fact about you #4"),
    P("Random fact about you #5"),
  ],

  /* ================================================================
     1. FIGHT CLUB — MMA & UFC
     ================================================================ */
  fightClub: {
    training: "I train MMA myself: 11 years at Ruthless Fight Company, both striking and grappling.",
    hero: "assets/fight/me/hero.jpg",   // Fight Club header photo
    gym: {
      videos: [
        { src: "assets/fight/me/sparring.mp4", poster: "assets/fight/me/sparring.jpg", label: "Sparring" },
        { src: "assets/fight/me/padwork.mp4", poster: "assets/fight/me/padwork.jpg", label: "Pad work" },
      ],
      photos: ["assets/fight/me/photo-1.jpg", "assets/fight/me/photo-2.jpg", "assets/fight/me/photo-3.jpg",
        "assets/fight/me/photo-4.jpg", "assets/fight/me/photo-5.jpg", "assets/fight/me/photo-6.jpg"],
    },
    // "My Fighter Profile" tab
    profile: { name: "Thomas", photo: "assets/fight/me/photo-1.jpg", gym: "Ruthless Fight Company", years: 11, disciplines: ["Striking", "Grappling"] },
    // Fighter portraits, by exact name: official full-body photos from each fighter's page on ufc.com (loaded from ufc.com).
    // A fighter without a photo here gets a silhouette. A GOAT entry can also set its own photo: "...".
    photos: {
      "Petr Yan": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2026-10/YAN_PETR_L_BELT_10-24.png?itok=emxapDGh",
      "Ilia Topuria": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2025-06/TOPURIA_ILIA_L_06-28.png?itok=DRPWPNCZ",
      "Conor McGregor": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2026-07/MCGREGOR_CONOR_L_07-11.png?itok=oPFhXwIA",
      "Alexander Volkanovski": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2026-10/VOLKANOVSKI_ALEXANDER_L_BELT_10-24.png?itok=voGYsH6L",
      "Carlos Prates": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2025-01/5/PRATES_CARLOS_L_08-17.png?itok=_Hqd6Xfd",
      "Max Holloway": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2024-04/HOLLOWAY_MAX_L_04-13.png?itok=mcRfmIq0",
      "Islam Makhachev": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2025-01/7/MAKHACHEV_ISLAM_L_BELT_01-18.png?itok=crqbSRmt",
      "Justin Gaethje": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2026-06/GAETHJE_JUSTIN_R_BELT_06-14.png?itok=cyzUtrXX",
      "Dustin Poirier": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2025-01/5/POIRIER_DUSTIN_L_06-01.png?itok=VHXq-Y5g",
      "José Aldo": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2025-05/ALDO_JOSE_L_05-10.png?itok=fpmGp-Kn",
      "Dan Hooker": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2026-11/HOOKER_DAN_L_11-21.png?itok=g9Q7cL3y",
      "Alex Pereira": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2025-03/PEREIRA_ALEX_L.png?itok=AMZ6OfEA",
      "Jon Jones": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2025-10/JONES_JON_L.png?itok=ZKUJM0wq",
      "Khabib Nurmagomedov": "https://ufc.com/images/styles/athlete_bio_full_body/s3/image/fighter_images/Khabib_Nurmagomedov/1NURMAGOMEDOV_KHABIB_L.png?itok=CcyXygi6",
      "Georges St-Pierre": "https://ufc.com/images/styles/athlete_bio_full_body/s3/image/ufc-fighter-container/68009/profile-galery/fullbodyleft-picture/Georges-St-Pierre_318_LeftFullBodyImage.png?itok=-3ZclHf1",
      "Israel Adesanya": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2026-12/ADESANYA_ISRAEL_L_12-05.png?itok=8dUT83Mz",
      "Merab Dvalishvili": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2022-08/DVALISHVILI_MERAB_L_08-20.png?itok=UNfxCucB",
      "Joshua Van": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2026-09/VAN_JOSHUA_L_BELT_09-19.png?itok=wZMR9MdV",
      "Manel Kape": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2026-06/KAPE_MANEL_L_06-20.png?itok=hx-69Gee",
      "Michael Morales": "https://ufc.com/images/styles/athlete_bio_full_body/s3/2025-01/5/MORALES_MICHAEL_L_08-24.png?itok=CCXil9g6",
    },
    goat: [
      // GOAT ranking, #1 first. note = why they're on the list
      { name: "Petr Yan", nickname: "No Mercy", record: "21-5-0", division: "Bantamweight", note: "An amazing style and he really knows how to defend a title. It's the style I look up to most. Just beautiful to watch." },
      { name: "Ilia Topuria", nickname: "El Matador", record: "17-1-0", division: "Lightweight", note: "A really clean style and some of the most beautiful knockouts in the sport." },
      { name: "Conor McGregor", nickname: "The Notorious", record: "22-7-0", division: "Welterweight", note: "A legend of the sport. Nobody has meant more for MMA." },
      { name: "Alexander Volkanovski", nickname: "The Great", record: "29-4-0", division: "Featherweight", note: "A true legend. He always knows exactly what he's doing." },
      { name: "Carlos Prates", nickname: "The Nightmare", record: "24-7-0", division: "Welterweight", note: "Crazy knockouts, and I love how long he can keep fighting. A total badass who does what he wants: smoking, drinking and still beating top contenders is insane." },
    ],
    // Fighters that can be dragged around in the tier list
    tierPool: ["Petr Yan", "Ilia Topuria", "Conor McGregor", "Alexander Volkanovski", "Carlos Prates", "Max Holloway", "Islam Makhachev", "Justin Gaethje", "Dustin Poirier", "José Aldo", "Dan Hooker", "Alex Pereira", "Jon Jones", "Khabib Nurmagomedov", "Georges St-Pierre", "Israel Adesanya", "Merab Dvalishvili"],
    // Your own starting tier list. Use the exact same labels/names as in tierPool.
    tiers: { S: ["Petr Yan", "Ilia Topuria", "Jon Jones"], A: ["Conor McGregor", "Alexander Volkanovski", "Carlos Prates", "Alex Pereira"], B: ["Max Holloway", "Khabib Nurmagomedov", "Georges St-Pierre", "Islam Makhachev", "Justin Gaethje", "Dustin Poirier"], C: ["José Aldo", "Dan Hooker", "Israel Adesanya", "Merab Dvalishvili"], D: [] },
    fights: [
      { title: "Dustin Poirier vs Dan Hooker", event: "UFC Fight Night, June 2020", result: "Poirier, unanimous decision", why: "Five rounds of nonstop war." },
      { title: "Justin Gaethje vs Max Holloway", event: "UFC 300, April 2024", result: "Holloway, KO, round 5", why: "Holloway pointed to the floor with seconds left, they stood and traded, and he knocked Gaethje out with one second on the clock." },
      { title: "Alexander Volkanovski vs Islam Makhachev", event: "UFC 284, February 2023", result: "Makhachev, unanimous decision", why: "Pound-for-pound #1 vs #2, and Volk took the bigger champion to the wire." },
    ],
    knockouts: [
      // video = YouTube video id, played in the Knockout reel when you press replay
      { title: "Max Holloway KOs Justin Gaethje", detail: "UFC 300, 2024. Right hand in the final second of round 5.", video: "Q-VCaTt_5jQ" },
      { title: "Ilia Topuria KOs Alexander Volkanovski", detail: "UFC 298, 2024. Right hand in round 2 to take the featherweight title.", video: "ruShsUQy9NM" },
      { title: "Conor McGregor KOs José Aldo", detail: "UFC 194, 2015. One left hand, 13 seconds, new featherweight champion.", video: "CI2N1-7tmYc" },
    ],
    predictions: [
      // Upcoming fights. Visitors can pick a winner; your pick is shown after they vote.
      { event: "UFC 336 · Toronto · Jan 30, 2027 · Flyweight title", red: "Joshua Van", blue: "Manel Kape", myPick: "red", method: "KO" },
      { event: "UFC 336 · Toronto · Jan 30, 2027 · Interim welterweight title", red: "Carlos Prates", blue: "Michael Morales", myPick: "red", method: "KO" },
    ],
  },

  /* ================================================================
     2. MY WORLD — TRAVEL
     Country names must match the globe's names, e.g. "Netherlands",
     "United States of America", "United Kingdom", "Japan", "Thailand".
     ================================================================ */
  world: {
    home: "Netherlands",
    visited: [
      // { country: "Japan", year: 2023, dates: "April 2023", rating: 4.5, memory: "Short memory",
      //   photo: "assets/photos/japan.jpg", photos: ["assets/photos/japan-2.jpg"] },
      // year, dates, rating (out of 5), memory, photo and photos are all optional.
      { country: "Malaysia", year: null, memory: null, photo: null },
      { country: "Thailand", year: null, memory: null, photo: null },
      { country: "Spain", year: null, memory: "Including Gran Canaria", photo: null },
      { country: "Greece", year: null, memory: null, photo: null },
      { country: "Turkey", year: null, memory: null, photo: null },
      { country: "Vietnam", year: null, memory: null, photo: null },
      { country: "Belgium", year: null, memory: null, photo: null },
      { country: "Germany", year: null, memory: null, photo: null },
      { country: "France", year: null, memory: null, photo: null },
      { country: "United States of America", year: null, memory: null, photo: null },
      { country: "Egypt", year: null, memory: null, photo: null },
      { country: "Switzerland", year: null, memory: null, photo: null },
      { country: "Austria", year: null, memory: null, photo: null },
    ],
    countryRanking: ["Malaysia", "Thailand", "United States"],
    cityRanking: ["New York", "Kuala Lumpur", "Rotterdam"],
    // Cinematic "Top cities" section: one photo and a short story per city
    cities: {
      "New York": { photo: null, story: P("Your story about New York") },
      "Kuala Lumpur": { photo: null, story: P("Your story about Kuala Lumpur") },
      Rotterdam: { photo: null, story: P("Your story about Rotterdam") },
    },
    bucketList: [
      { place: "Japan", why: "Super high-tech", done: false },
      { place: "China", why: "Super high-tech", done: false },
      { place: "South Korea", why: "Super high-tech", done: false },
    ],
    photos: [
      { photo: null, caption: P("Travel photo caption"), place: P("Place") },
      { photo: null, caption: P("Travel photo caption"), place: P("Place") },
      { photo: null, caption: P("Travel photo caption"), place: P("Place") },
    ],
  },

  /* ================================================================
     3. FOOD ARCHIVES
     ================================================================ */
  food: {
    // Dish photos: Wikimedia Commons (free licences, credits on each file page). Swap for your own in assets/photos/.
    dishes: [
      { name: "Claypot Eggplant with Minced Pork & Salted Fish", cuisine: "Cantonese", note: "Rich, savoury and packed with umami. The combination of soft eggplant, minced pork and salted fish is unbeatable.", photo: "https://commons.wikimedia.org/wiki/Special:FilePath/Yuxiangqiezi.jpg?width=700" },
      { name: "Peking Duck", cuisine: "Chinese", note: "Crispy skin, tender duck, thin pancakes and sweet sauce. The perfect combination of flavours and textures.", photo: "https://commons.wikimedia.org/wiki/Special:FilePath/Sliced_Peking_Duck_with_traditional_condiments.jpg?width=700" },
      { name: "Pesto Pasta with Prawns", cuisine: "Italian", note: "Fresh basil pesto, perfectly cooked pasta and juicy prawns. Simple ingredients done exceptionally well.", photo: "https://commons.wikimedia.org/wiki/Special:FilePath/Restaurant_Vincenzo_Cucina_Italiana_(Orlando)_-_spaghetti_al_pesto_with_shrimps.jpg?width=700" },
      { name: "Curry Laksa", cuisine: "Malaysian", note: "Creamy, spicy and comforting. Everything I love about Malaysian food in one bowl.", photo: "https://commons.wikimedia.org/wiki/Special:FilePath/Curry_Laksa.jpg?width=700" },
    ],
    specialMention: { name: "Grandma's Cooking", note: "Forever undefeated. No restaurant could ever replace my Chinese grandma's cooking." },
    cuisines: ["Chinese", "Mediterranean", "Middle Eastern", "Italian", "Japanese"],
    reviews: [
      // rating out of 5 (halves allowed); price optional
      { place: "Orchid", city: "Kuala Lumpur, Malaysia", rating: 5, order: "Lamb Biryani", verdict: "Rich, aromatic biryani with tender lamb and perfectly seasoned rice.", price: null },
      { place: "Ming Dynasty", city: "The Hague, Netherlands", rating: 5, order: "Claypot Eggplant with Minced Pork & Salted Fish", verdict: "My all-time favourite dish, prepared exactly the way I love it.", price: null },
      { place: "Yuniku", city: "Zoetermeer, Netherlands", rating: 5, order: "All kinds of sushi", verdict: "My go-to sushi restaurant in the Netherlands.", price: null },
    ],
    bucketList: [
      { dish: "Traditional Cantonese Claypot Rice", where: "Hong Kong", done: false },
      { dish: "Authentic Peking Duck", where: "Beijing, China", done: false },
      { dish: "Authentic Greek Seafood", where: "Greek Islands, Greece", done: false },
      { dish: "Authentic Sushi Omakase", where: "Tokyo, Japan", done: false },
    ],
    // Your own food photos (stills from your videos), shown in the Photos tab.
    photos: ["assets/food/p01.jpg", "assets/food/p02.jpg", "assets/food/p03.jpg", "assets/food/p04.jpg", "assets/food/p05.jpg", "assets/food/p06.jpg", "assets/food/p07.jpg", "assets/food/p08.jpg", "assets/food/p09.jpg", "assets/food/p10.jpg", "assets/food/p11.jpg", "assets/food/p12.jpg", "assets/food/p13.jpg", "assets/food/p14.jpg", "assets/food/p15.jpg", "assets/food/p16.jpg", "assets/food/p17.jpg", "assets/food/p18.jpg", "assets/food/p19.jpg"],
    obsessions: ["Cantonese comfort food", "Discovering Kuala Lumpur's hidden food gems", "Middle Eastern food and lamb biryani", "Finding the perfect sushi spot", "Traditional charcoal-grilled seafood"],
    outro: "Always looking for the next memorable meal, whether it's at a hidden local restaurant, a street food stall or my grandma's dining table.",
  },

  /* ================================================================
     4. IN ROTATION — MUSIC
     colors: two hex colours used to paint the vinyl label/sleeve
     ================================================================ */
  music: {
    records: [
      { album: "F*ck The World", artist: "Brent Faiyaz", year: 2020, colors: ["#f4f1ea", "#c8102e"], fav: "Clouded" },
      { album: "Flower Boy", artist: "Tyler, The Creator", year: 2017, colors: ["#f28c28", "#f6d32d"], fav: "Boredom" },
      { album: "Macadelic", artist: "Mac Miller", year: 2012, colors: ["#ffffff", "#d62828"], fav: "The Question" },
      { album: "ALL-AMERIKKKAN BADA$$", artist: "Joey Bada$$", year: 2017, colors: ["#8ecae6", "#b22234"], fav: "TEMPTATION" },
      { album: "T R A P S O U L", artist: "Bryson Tiller", year: 2015, colors: ["#3a1414", "#8b1e1e"], fav: "Don't" },
    ],
    artists: ["Brent Faiyaz", "Rex Orange County", "Mac Miller", "Tyler, The Creator"],
    songs: ["Clouded — Brent Faiyaz", "Sunflower — Rex Orange County", "Good News — Mac Miller", "Like Him — Tyler, The Creator", "Love Is Only a Feeling — Joey Bada$$", "Trust — Brent Faiyaz", "Edition — Rex Orange County", "The Question — Mac Miller", "TEMPTATION — Joey Bada$$", "Don't — Bryson Tiller"],
    // Mood playlists. `vibe` picks the generated background loop: "chill" | "hype" | "night" | "sunny"
    playlists: [
      { mood: "Malaysia playlist", vibe: "sunny", songs: ["Foreplay — Jalen Santoy", "Let's Straighten It Out — O.V. Wright", "Clouded — Brent Faiyaz", "Messi — June Freedom, Naïka", "Let Go — Aaron May", "Vaitimbora — Mari Froes, Trinix", "The Question — Mac Miller, Lil Wayne", "Boredom — Tyler, The Creator, Rex Orange County", "Z4L — Smino, Young Pink, Jay2", "Them Changes — Thundercat", "Champagne Shots — Sainté", "TEMPTATION — Joey Bada$$", "Love Is Only a Feeling — Joey Bada$$", "Higher — Rihanna", "Henny & Gingerale — Mayer Hawthorne", "Edition — Rex Orange County", "Vlinders — Brainpower, Dicecream", "Africa — iovej, Santea2", "Good News — Mac Miller", "Futuristic — Yung D3mz, Tera Kòrà", "Andréia — June Freedom", "Love Songs — Kaash Paige", "Who Told You — J Hus, Drake", "Remember Me — UMI", "Neither Do I — Stwo, Jeremih", "Sunflower — Rex Orange County", "I Don't Trust Myself (With Loving You) — John Mayer", "Euphoria — Don Toliver, Kaash Paige, Travis Scott", "Could've Been — H.E.R., Bryson Tiller", "Don't — Bryson Tiller", "Dopamine — Kish, JMANI, GIVANO", "Like Him — Tyler, The Creator, Lola Young", "ADDICTED — CKay, The Cavemen.", "Fair Trade — Drake, Travis Scott", "Feels Like Summer — Childish Gambino", "Trust — Brent Faiyaz", "Pain And Misery — The Teskey Brothers", "Morning Stress (Sped Up) — D Jay", "DEAD MAN WALKING — Brent Faiyaz"], link: null },
      { mood: "Late night drive", vibe: "night", songs: ["DEAD MAN WALKING — Brent Faiyaz", "Trust — Brent Faiyaz", "Neither Do I — Stwo, Jeremih", "Euphoria — Don Toliver, Kaash Paige, Travis Scott", "Could've Been — H.E.R., Bryson Tiller", "Don't — Bryson Tiller", "Love Songs — Kaash Paige", "Higher — Rihanna"], link: null },
      { mood: "Gym / pre-fight", vibe: "hype", songs: ["Fair Trade — Drake, Travis Scott", "Who Told You — J Hus, Drake", "Z4L — Smino, Young Pink, Jay2", "TEMPTATION — Joey Bada$$", "Foreplay — Jalen Santoy", "Morning Stress (Sped Up) — D Jay"], link: null },
      { mood: "Sunday morning", vibe: "sunny", songs: ["Feels Like Summer — Childish Gambino", "Sunflower — Rex Orange County", "Boredom — Tyler, The Creator, Rex Orange County", "Henny & Gingerale — Mayer Hawthorne", "Let's Straighten It Out — O.V. Wright", "Edition — Rex Orange County", "Remember Me — UMI"], link: null },
      { mood: "Focus mode", vibe: "chill", songs: ["Them Changes — Thundercat", "I Don't Trust Myself (With Loving You) — John Mayer", "Pain And Misery — The Teskey Brothers", "Good News — Mac Miller", "Love Is Only a Feeling — Joey Bada$$", "Let Go — Aaron May"], link: null },
    ],
  },

  /* ================================================================
     5. THE CINEMA
     rating out of 10
     ================================================================ */
  cinema: {
    films: [
      { title: "The Odyssey", year: 2026, rating: 9, review: "Kept me intrigued from start to finish.", genre: "Epic adventure", poster: "assets/cinema/odyssey.jpg", trailer: "Mzw2ttJD2qQ" },
      { title: "Star Wars: Revenge of the Sith", year: 2005, rating: 9, review: "This one is simply my childhood.", genre: "Sci-fi", poster: "assets/cinema/revenge-of-the-sith.jpg", trailer: "5UnjrG_N8hU" },
      { title: "What Happens in Vegas", year: 2008, rating: 9, review: "Just really, really funny.", genre: "Romantic comedy", poster: "assets/cinema/what-happens-in-vegas.jpg", trailer: "NLdkkpMrZIY" },
    ],
    series: [
      { title: "From", seasons: null, rating: 10, review: P("Review"), poster: "assets/cinema/from.jpg", trailer: "pDHqAj4eJcM" },
      { title: "Avatar: The Last Airbender", seasons: 3, rating: 10, review: P("Review"), poster: "assets/cinema/avatar-the-last-airbender.jpg", trailer: "d1EnW4kn1kg" },
      { title: "Avatar: Seven Havens", seasons: null, rating: 10, review: "Currently watching.", poster: "assets/cinema/seven-havens.jpg", trailer: "nhdh962_ee0" },
      { title: "Rick and Morty", seasons: null, rating: 10, review: P("Review"), poster: "assets/cinema/rick-and-morty.jpg", trailer: "ySYnTO7leqI" },
      { title: "Snowfall", seasons: 6, rating: 10, review: P("Review"), poster: "assets/cinema/snowfall.jpg", trailer: "hoJzibuefgU" },
    ],
    characters: [
      { name: "Uncle Iroh", from: "Avatar: The Last Airbender", quote: "Pride is not the opposite of shame, but its source.", photo: "assets/cinema/iroh.jpg" },
      { name: "Zuko", from: "Avatar: The Last Airbender", quote: "That's rough, buddy.", photo: "assets/cinema/zuko.jpg" },
      { name: "Aang", from: "Avatar: The Last Airbender", quote: "When we hit our lowest point, we are open to the greatest change.", photo: "assets/cinema/aang.jpg" },
      { name: "Obi-Wan Kenobi", from: "Star Wars: Revenge of the Sith", quote: "You were the chosen one!", photo: "assets/cinema/obi-wan.jpg" },
      { name: "Rick Sanchez", from: "Rick and Morty", quote: "Wubba lubba dub dub!", photo: "assets/cinema/rick.jpg" },
      { name: "Morty Smith", from: "Rick and Morty", quote: "Aw geez, Rick.", photo: "assets/cinema/morty.jpg" },
    ],
    watchlist: ["Attack on Titan", "Avatar: Seven Havens (Season 2)", "From (newest season)"],
    // Pool for the "Roll the reel" random recommendation. Leave empty to use films + series.
    recommendations: [],
  },

  /* ================================================================
     7. ABOUT ME — character profile
     stats: 0–100. null = not filled in yet
     ================================================================ */
  about: {
    class: "Ambitious Fighter-Builder",
    origin: "Chinese-Malaysian · Dutch · Indonesian",
    level: 23, // age
    photo: "assets/photos/about.jpg",
    bio: "A 23-year-old with Chinese-Malaysian, Dutch and Indonesian roots. Trains MMA, builds with AI and is always looking for the next level to unlock.",
    stats: [
      { label: "Curiosity", value: 100 },
      { label: "Humour", value: 100 },
      { label: "Cooking", value: 90 },
      { label: "Patience", value: 45 },
      { label: "Fight IQ", value: 80 },
    ],
    traits: ["Curious", "Driven", "Open-minded"],
    interests: ["MMA", "AI"],
    strengths: ["Ambitious, aims high", "Entrepreneurial mindset", "Fast, eager learner"],
    weaknesses: ["Can overthink decisions", "Asks for a lot of feedback", "Wants results fast"],
    habits: ["Analyses every problem in depth", "Keeps learning new skills and tools", "Turns ideas into projects and builds them"],
    funnyFacts: ["Built this entire website, Thomas.exe, together with AI."],
    alts: [], // optional extra "skins", e.g. { name: "Gym Thomas", blurb: "..." }
  },

  /* ================================================================
     8. SIDE QUESTS
     status: "done" | "active" | "locked" | "bucket"   progress: 0–100
     type:   "main" | "side"
     ================================================================ */
  quests: [
    { title: "Build a life in Asia", type: "main", status: "active", progress: 60, reward: "A home on the other side of the world", steps: ["Move abroad", "Settle in Kuala Lumpur", "Make it feel like home"] },
    { title: "Complete my International Business degree", type: "main", status: "active", progress: 70, reward: "A diploma and a ticket to anywhere", steps: ["Pass every block", "Study a semester in Asia", "Graduate"] },
    { title: "Build an international career", type: "main", status: "active", progress: 20, reward: "Work that takes me around the world", steps: ["Gain international experience", "Land a job abroad"] },
    { title: "Live and work abroad", type: "side", status: "done", progress: 100, reward: "Beyond Borders", steps: ["Move abroad", "Start working there"] },
    { title: "Visit 20 countries", type: "side", status: "active", progress: 65, reward: "A very full passport", steps: ["13 / 20 countries visited"] },
    { title: "Explore Sri Lanka", type: "side", status: "locked", progress: 0, reward: "Tea fields and coastlines", steps: ["Plan the trip", "Go"] },
    { title: "Study abroad for a semester in Asia", type: "side", status: "locked", progress: 0, reward: "A semester to remember", steps: ["Get accepted", "Pack my bags"] },
    { title: "Attend a live UFC event", type: "side", status: "bucket", progress: 0, reward: "Seeing it from cageside", steps: ["Get tickets", "Be there live"] },
    { title: "Train MMA in another country", type: "side", status: "bucket", progress: 0, reward: "New gym, new lessons", steps: ["Find a gym abroad", "Train there"] },
    { title: "Build Thomas.exe", type: "side", status: "active", progress: 80, reward: "The Builder", steps: ["Design the OS", "Build every app", "Go live"] },
    { title: "Go on a solo backpacking trip", type: "side", status: "bucket", progress: 0, reward: "Just me and a backpack", steps: ["Pick a route", "Go solo"] },
  ],
  // Real-life achievements shown in the Side Quests sidebar. on: false = not unlocked yet
  questAchievements: [
    { name: "The Fighter", desc: "11 years of MMA experience", on: true },
    { name: "The Explorer", desc: "Visited 13 countries", on: true },
    { name: "Beyond Borders", desc: "Moved abroad", on: true },
    { name: "The Builder", desc: "Built my own interactive website", on: false },
  ],

  /* ================================================================
     10. CURRENTLY — snapshot of right now
     ================================================================ */
  currently: {
    // Edit freely: any field left empty ("" or []) hides its card.
    updated: "2026-12-16", // YYYY-MM-DD, shown as "Last updated"
    listening: {
      artist: "Brent Faiyaz",
      album: "Wasteland",
      // Official artist photo + album cover (Deezer CDN). Leave "" to look them up automatically by artist/album.
      photo: "https://cdn-images.dzcdn.net/images/artist/b8e169149cdba38bbabcb8ec9d0388a8/1000x1000-000000-80-0-0.jpg",
      cover: "https://cdn-images.dzcdn.net/images/cover/51d0d130671262611c927bd63c192670/1000x1000-000000-80-0-0.jpg",
    },
    eating: { title: "Cantonese comfort food", note: "And discovering Kuala Lumpur's hidden food gems" },
    building: "Thomas.exe",
    location: "Kuala Lumpur, Malaysia",
    doing: "Finishing my internship abroad",
    interests: ["MMA & UFC", "AI & creative technology", "Travelling"],
    next: "Sri Lanka",
    mood: "Enjoying life abroad",
  },
  // Classified (Operation Thomas): optional secret video, e.g. "assets/video/exhibit-v.mp4". null = "Tape not yet recovered."
  classified: { video: null },
};

