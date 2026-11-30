/*
 * ===== ДАННЫЕ КЛИЕНТА: Kaszmir Kosmetologia Holistyczna =====
 * Реальные данные: Google Maps (адрес, часы пн–пт 9–18, телефон, рейтинг 4,9 / 59),
 * Instagram @kaszmir_kosmetologia (1076 подписчиков; bio: «Eksperci pielęgnacji skóry •
 * Holistyczna konsultacja + spersonalizowany Beauty Plan • Indywidualne terapie skór trudnych»;
 * услуги: kosmetologia, rzęsy, brwi, paznokcie; посты: LED, terapia trądziku, Kobido, szkolenia).
 * Из отзывов: Ania (masaż Kobido), Anastazja (manicure hybrydowy, henna brwi), «troska», «atmosfera».
 * Названия процедур примерные, цены и фото — ПРИМЕРНЫЕ (Unsplash).
 */
const SITE = {
  demo: true,
  ownerPitch: [
    "Klientka sama układa swój Beauty Plan, zanim przyjdzie na konsultację",
    "Cennik i zabiegi widać w Google, a nie tylko na Instagramie",
    "Prośba o termin przychodzi gotowa: zabieg, dzień, godzina",
    "Link do strony można wstawić w bio na Instagramie",
    "Zmiany w cenniku robię za Panią, bez logowania",
  ],

  name: "Kaszmir Kosmetologia Holistyczna",
  short: "Kaszmir",
  tagline: "Kosmetologia holistyczna · Zamość",
  heroText: "Eksperci pielęgnacji skóry. Zaczynamy od holistycznej konsultacji, potem dostajesz spersonalizowany Beauty Plan i indywidualną terapię, także dla skóry trudnej.",
  heroImage: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=80",
  rating: { value: "4,9", count: 59, source: "Google" },

  // kategorie z bio na Instagramie, zabiegi i ceny PRZYKŁADOWE
  menu: {
    "Skóra": [
      { name: "Konsultacja holistyczna + Beauty Plan", time: 45, price: 100, tag: "Na start" },
      { name: "Terapia skóry trądzikowej", time: 60, price: 220 },
      { name: "Peeling chemiczny", time: 45, price: 180 },
      { name: "Oczyszczanie wodorowe", time: 60, price: 190 },
      { name: "Terapia światłem LED", time: 30, price: 90 },
    ],
    "Masaż": [
      { name: "Masaż twarzy Kobido", time: 75, price: 230, tag: "Ulubiony" },
      { name: "Kobido + maska LED", time: 100, price: 290 },
    ],
    "Rzęsy i brwi": [
      { name: "Przedłużanie rzęs 1:1", time: 120, price: 160 },
      { name: "Laminacja rzęs", time: 60, price: 130 },
      { name: "Henna i regulacja brwi", time: 40, price: 60 },
    ],
    "Paznokcie": [
      { name: "Manicure hybrydowy", time: 75, price: 110 },
      { name: "Przedłużanie żelem", time: 120, price: 170 },
      { name: "French / baby boomer", time: 90, price: 140 },
    ],
  },

  // pytania do Beauty Planu
  quiz: [
    { q: "Czego dziś potrzebuje Twoja skóra?", key: "need", options: [
      { v: "acne", label: "Mniej niedoskonałości", icon: "✦" },
      { v: "glow", label: "Blask i nawilżenie", icon: "☼" },
      { v: "age", label: "Jędrność i mniej zmarszczek", icon: "◠" },
      { v: "relax", label: "Chwila relaksu", icon: "❀" },
    ] },
    { q: "Jak opisałabyś swoją skórę?", key: "skin", options: [
      { v: "oily", label: "Tłusta lub mieszana" },
      { v: "dry", label: "Sucha, ściągnięta" },
      { v: "sens", label: "Wrażliwa, z naczynkami" },
      { v: "norm", label: "Raczej normalna" },
    ] },
    { q: "Co dodać do planu?", key: "extra", multi: true, options: [
      { v: "lash", label: "Rzęsy" },
      { v: "brow", label: "Brwi" },
      { v: "nails", label: "Paznokcie" },
      { v: "none", label: "Tylko skóra" },
    ] },
  ],

  team: [
    { name: "Ania", role: "Masaż Kobido", note: "Goście piszą, że po jej masażu wychodzą zrelaksowani jak nigdy." },
    { name: "Anastazja", role: "Paznokcie i brwi", note: "Manicure hybrydowy i henna, które klientki polecają dalej." },
  ],

  reviews: [
    { text: "Od wejścia do salonu czuć troskę. Masaż Kobido u Ani pozwolił mi naprawdę odpocząć.", author: "z opinii w Google" },
    { text: "Najlepszy salon! Robię tu manicure hybrydowy i hennę brwi, polecam każdemu.", author: "z opinii w Google" },
    { text: "Chodzę na przedłużanie paznokci żelem i ostatnio na Kobido. Za każdym razem czuję się zaopiekowana.", author: "z opinii w Google" },
  ],

  gallery: [
    "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1552693673-1bf958298935?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=900&q=80",
  ],

  hours: { 0: null, 1: ["09:00", "18:00"], 2: ["09:00", "18:00"], 3: ["09:00", "18:00"], 4: ["09:00", "18:00"], 5: ["09:00", "18:00"], 6: null },

  contacts: {
    address: "ul. Lipska 61A/5",
    city: "22-400 Zamość",
    phone: "503 679 878",
    phoneRaw: "+48503679878",
    instagram: "kaszmir_kosmetologia",
    mapsQuery: "Kaszmir Kosmetologia Holistyczna, Lipska 61A, Zamość",
  },
};
