/*
 * ===== ДАННЫЕ КЛИЕНТА: CopaCabana Burger =====
 * Реальные данные: Facebook (описание, меню-картинка из поста 11.07.2025, акции среды/четверга,
 * правила доставки и упаковки, парковка у Hotelu Jubilat), Google (рейтинг).
 * Меню и цены ПЕРЕПИСАНЫ с их меню от июля 2025 (могли измениться). Фото — Unsplash (примерные).
 */
const SITE = {
  demo: true,
  ownerPitch: [
    "Menu z cenami w Google, a nie tylko jako zdjęcie w poście",
    "Klient sam składa zamówienie, strona liczy dowóz i opakowania",
    "Promocje środy i czwartku liczą się same w koszyku",
    "Zamówienie przychodzi SMS-em, bez przepisywania przez telefon",
    "Zmiany w menu i cenach robię za Was, bez logowania",
  ],

  name: "CopaCabana Burger",
  tagline: "Drink & Burger Bar",
  heroImage: "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=1200&q=80",
  rating: { value: "4,8", count: 479, source: "Google" },

  currency: "zł",
  // Zasady z Waszych postów
  rules: {
    packaging: 2,          // opakowanie na wynos, za każdą pozycję
    freeKm: 1,             // pierwszy km gratis
    perKm: 2,              // każdy kolejny rozpoczęty km
    minDelivery: 50,       // minimalne zamówienie w dowozie
  },

  burgers: [
    { name: "Basic", g: 300, solo: 32, fries: 39, desc: "wołowina, ser mimolette, ogórek konserwowy, czerwona cebula, pomidor, sos majonezowy" },
    { name: "Klasyczny", g: 380, solo: 36, fries: 43, desc: "wołowina, ser mimolette, karmelizowana cebula, pomidor, bekon, ogórek konserwowy, roszponka, krążki cebulowe, sos BBQ, sos majonezowy" },
    { name: "CopaCabana", g: 350, solo: 35, fries: 42, tag: "Firmowy", desc: "chrupiący kurczak, ser mimolette, krążki cebulowe, grillowany ananas, roszponka, czerwona cebula, sos majonezowy, sos chilli" },
    { name: "Góralski", g: 380, solo: 35, fries: 42, desc: "wołowina, ser wędzony, bekon, konfitura z żurawiny, rukola, ogórek kiszony, czerwona cebula, sos serowy BBQ" },
    { name: "Podwójny Cheeseburger", g: 520, solo: 49, fries: 56, tag: "Dla głodnych", desc: "podwójna wołowina, podwójny ser mimolette, podwójny bekon, roszponka, czerwona cebula, ogórek konserwowy, sos BBQ, sos majonezowy" },
    { name: "Czeski", g: 460, solo: 44, fries: 51, desc: "wołowina, ser smażony, grillowane pieczarki, rukola, bekon, czerwona cebula, ogórek konserwowy, sos tatarski z kaparami" },
    { name: "Meksykański", g: 350, solo: 38, fries: 45, hot: true, desc: "wołowina, ser mimolette, jalapeño, guacamole, bekon, nachosy, czerwona cebula, roszponka, sos meksykański" },
    { name: "Węgierski", g: 380, solo: 38, fries: 45, desc: "wołowina, ser mimolette, pasta z pieczonej papryki, bekon, rukola, grillowany bakłażan, śliwka węgierka, piklowana papryczka, sos BBQ" },
    { name: "Tajski", g: 320, solo: 38, fries: 45, desc: "krewetki w chrupiącej tempurze, marynowany imbir, krążki cebulowe, zielona fasolka, roszponka, czerwona cebulka, sos tamaryndowy-mango" },
    { name: "Amerykański", g: 340, solo: 38, fries: 45, desc: "wołowina, ser raclette, czips z chorizo, ogórek konserwowy, prażona cebulka, roszponka, czerwona cebula, sos musztardowo-majonezowy" },
    { name: "Francuski", g: 350, solo: 36, fries: 43, desc: "wołowina, ser blue cheese, burak marynowany, bekon, rukola, czerwona cebula, sos majonezowo-chrzanowy" },
    { name: "Włoski", g: 350, solo: 35, fries: 42, desc: "wołowina, mozzarella, rukola, suszone pomidory, pesto alla genovese, grillowana cukinia, pesto z pomidorów" },
    { name: "BBQ Pulled Pork", g: 300, solo: 35, fries: 42, desc: "szarpana wieprzowina w sosie BBQ, ser mimolette, czerwona kapusta, natka pietruszki, ogórek kiszony, krążki cebulowe, sos majonezowy" },
  ],
  swapNote: "Frytki zamienisz na nachosy (0 zł), krążki cebulowe lub bataty (+4 zł). Mięso na kotleta vege lub chrupiącego kurczaka (0 zł).",

  menu: {
    "Przekąski": [
      { name: "Frytki", g: "300 g", price: 15 },
      { name: "Frytki z batatów", g: "300 g", price: 20 },
      { name: "Krążki cebulowe", g: "10 szt.", price: 15 },
      { name: "Panierowane mini serki", g: "180 g", price: 17 },
      { name: "Stripsy z kurczaka", g: "450 g", price: 36, desc: "z frytkami i sosami" },
      { name: "Krewetki w tempurze", g: "8 szt.", price: 42, desc: "z limonką i sosami" },
      { name: "Krewetki w panko", g: "10 szt.", price: 37, desc: "z limonką i sosami" },
      { name: "Nachosy", g: "240 g", price: 24, desc: "z serem, salsą i jalapeño" },
      { name: "Frytki z pulled pork", g: "550 g", price: 38, desc: "wieprzowina BBQ, jalapeño, boczek, prażona cebulka" },
      { name: "Ser smażony", g: "390 g", price: 29, desc: "z frytkami i sosem" },
    ],
    "Sałatki": [
      { name: "Cezar", g: "330 g", price: 35, desc: "rzymska, sos cezar, grzanki, chrupiący kurczak, chips z bekonu, parmezan" },
      { name: "Krewet", g: "260 g", price: 35, desc: "mix sałat, chrupiące krewetki, sos miodowo-musztardowy, cukinia" },
      { name: "Grucha", g: "210 g", price: 32, desc: "camembert, nerkowce, karmelizowana gruszka, dressing miodowo-musztardowy" },
      { name: "Burak", g: "200 g", price: 32, desc: "rukola, marynowany burak, ser blue, suszone pomidory, ciecierzyca" },
    ],
    "Kawa i herbata": [
      { name: "Americano", g: "110 ml", price: 10 },
      { name: "Espresso", g: "50 ml", price: 8 },
      { name: "Latte", g: "200 ml", price: 12 },
      { name: "Iced latte", g: "200 ml", price: 16 },
      { name: "Herbata czarna / owocowa", g: "0,3 l", price: 9 },
    ],
  },

  gallery: [
    "https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1561758033-d89a9ad46330?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=900&q=80",
  ],

  // Godziny z Waszego menu: wt–czw 14–22, pt–sob 14–24, nd 14–22, pn odpoczywamy :)
  hours: { 0: ["14:00", "22:00"], 1: null, 2: ["14:00", "22:00"], 3: ["14:00", "22:00"], 4: ["14:00", "22:00"], 5: ["14:00", "24:00"], 6: ["14:00", "24:00"] },

  contacts: {
    address: "Wyszyńskiego 52",
    city: "22-400 Zamość",
    parking: "Wjazd i parking jak do Hotelu Jubilat",
    phone: "514 890 109",
    phoneRaw: "+48514890109",
    mapsQuery: "CopaCabana Burger, Wyszyńskiego 52, Zamość",
  },
};
