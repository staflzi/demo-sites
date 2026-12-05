/*
 * ===== ПРИМЕР ДЛЯ ВИТРИНЫ: бургерная (обезличенная копия) =====
 * Название, адрес, телефон, меню, оценка и отзывы ВЫДУМАННЫЕ. Фото — Unsplash.
 * Кнопки звонка/SMS перехватывает ../wspolne/demo-guard.js.
 */
const SITE = {
  demo: true,
  demoText: "Przykładowa strona dla burgerowni. Nazwa, menu, ceny, zdjęcia, ocena i opinie są przykładowe.",
  ownerPitch: [
    "Menu z cenami w Google, a nie tylko jako zdjęcie w poście",
    "Klient sam składa zamówienie, strona liczy dowóz i opakowania",
    "Promocje środy i czwartku liczą się same w koszyku",
    "Zamówienie przychodzi gotowe, bez przepisywania przez telefon",
    "Zmiany w menu i cenach robię za Ciebie, bez logowania",
  ],

  name: "Twój Burger",
  tagline: "Grill & Burger Bar",
  heroImage: "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=1200&q=80",
  rating: { value: "4,9", count: 120, source: "Google" },

  currency: "zł",
  // Zasady dowozu (przykładowe)
  rules: {
    packaging: 2,          // opakowanie na wynos, za każdą pozycję
    freeKm: 1,             // pierwszy km gratis
    perKm: 2,              // każdy kolejny rozpoczęty km
    minDelivery: 50,       // minimalne zamówienie w dowozie
  },

  burgers: [
    { name: "Basic", g: 300, solo: 32, fries: 39, desc: "wołowina, cheddar, ogórek konserwowy, czerwona cebula, pomidor, sos majonezowy" },
    { name: "Klasyczny", g: 380, solo: 36, fries: 43, desc: "wołowina, cheddar, karmelizowana cebula, pomidor, bekon, ogórek konserwowy, roszponka, krążki cebulowe, sos BBQ, sos majonezowy" },
    { name: "Tropikalny", g: 350, solo: 35, fries: 42, tag: "Firmowy", desc: "chrupiący kurczak, cheddar, grillowany ananas, krążki cebulowe, sałata, czerwona cebula, sos chilli-mango" },
    { name: "Podwójny Cheeseburger", g: 520, solo: 49, fries: 56, tag: "Dla głodnych", desc: "podwójna wołowina, podwójny cheddar, podwójny bekon, roszponka, czerwona cebula, ogórek konserwowy, sos BBQ, sos majonezowy" },
    { name: "Meksykański", g: 350, solo: 38, fries: 45, hot: true, desc: "wołowina, cheddar, jalapeño, guacamole, bekon, nachosy, czerwona cebula, roszponka, sos meksykański" },
    { name: "Włoski", g: 350, solo: 35, fries: 42, desc: "wołowina, mozzarella, rukola, suszone pomidory, pesto alla genovese, grillowana cukinia, pesto z pomidorów" },
    { name: "BBQ Pulled Pork", g: 300, solo: 35, fries: 42, desc: "szarpana wieprzowina w sosie BBQ, cheddar, czerwona kapusta, natka pietruszki, ogórek kiszony, krążki cebulowe, sos majonezowy" },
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
        { name: "Nachosy", g: "240 g", price: 24, desc: "z serem, salsą i jalapeño" },
      { name: "Frytki z pulled pork", g: "550 g", price: 38, desc: "wieprzowina BBQ, jalapeño, boczek, prażona cebulka" },
      { name: "Ser smażony", g: "390 g", price: 29, desc: "z frytkami i sosem" },
    ],
    "Sałatki": [
      { name: "Cezar", g: "330 g", price: 35, desc: "rzymska, sos cezar, grzanki, chrupiący kurczak, chips z bekonu, parmezan" },
      { name: "Z krewetkami", g: "260 g", price: 35, desc: "mix sałat, chrupiące krewetki, sos miodowo-musztardowy, cukinia" },
      { name: "Z gruszką", g: "210 g", price: 32, desc: "camembert, nerkowce, karmelizowana gruszka, dressing miodowo-musztardowy" },
      { name: "Z burakiem", g: "200 g", price: 32, desc: "rukola, marynowany burak, ser blue, suszone pomidory, ciecierzyca" },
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

  // 0 = niedziela. null = zamknięte.
  hours: { 0: ["14:00", "22:00"], 1: null, 2: ["14:00", "22:00"], 3: ["14:00", "22:00"], 4: ["14:00", "22:00"], 5: ["14:00", "24:00"], 6: ["14:00", "24:00"] },

  contacts: {
    address: "ul. Przykładowa 1",
    city: "22-400 Zamość",
    parking: "Parking przed lokalem",
    phone: "000 000 000",
    phoneRaw: "+48000000000",
    mapsQuery: "Rynek Wielki, Zamość",
  },
};
