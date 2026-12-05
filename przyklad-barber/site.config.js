/*
 * ===== ПРИМЕР ДЛЯ ВИТРИНЫ: барбершоп (обезличенная копия) =====
 * Название, адрес, телефон, имена, оценка и отзывы ВЫДУМАННЫЕ. Фото — Unsplash.
 * Кнопки звонка/SMS перехватывает ../wspolne/demo-guard.js.
 */
const SITE = {
  demo: true,
  demoText: "Przykładowa strona dla barbera. Nazwa, ceny, zdjęcia, ocena i opinie są przykładowe.",
  demoAuthor: "",
  ownerPitch: [
    "Klienci zapisują się sami, bez dzwonienia w trakcie strzyżenia",
    "Cennik usług widać od razu w Google, a nie tylko na Facebooku",
    "Rodzice widzą, że dzieci są tu mile widziane",
    "Pakiet przed ślubem jako osobna, łatwa do znalezienia usługa",
    "Zmiany w cenniku robię za Ciebie, bez logowania",
  ],
  schemaType: "BarberShop",

  name: "Twój Barber",
  logoMain: "Twój",
  logoAccent: "Barber",
  eyebrow: "Barber shop · golenie i strzyżenie · Zamość",
  titleLines: ["Męskie strzyżenie", "bez czekania"],
  heroText: "Fade, klasyczne cięcia, broda i golenie brzytwą. Spokojnie także z najmłodszymi klientami. Zarezerwuj termin online i przyjdź na swoją godzinę.",
  heroImage: "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=1600&q=80",

  rating: { value: "4,9", count: 150, source: "Google" },

  colors: { accent: "#d0303b", accentDark: "#a8222c", bg: "#f7f4ee", surface: "#ffffff", ink: "#1c2a4a", muted: "#6a7088" },

  // Usługi, ceny i czas PRZYKŁADOWE
  services: [
    { name: "Strzyżenie męskie", desc: "Klasyczne cięcie albo fade", time: 40, price: 50 },
    { name: "Strzyżenie + broda", desc: "Pełny pakiet: włosy i broda", time: 70, price: 85, tag: "Najczęściej" },
    { name: "Strzyżenie brody i wąsów", desc: "Konturowanie i trymowanie", time: 30, price: 35 },
    { name: "Golenie brody brzytwą", desc: "Klasycznie, na gorąco", time: 30, price: 40 },
    { name: "Golenie głowy brzytwą", desc: "Gładko, z pielęgnacją skóry", time: 35, price: 45 },
    { name: "Strzyżenie chłopięce", desc: "Spokojnie i bez stresu", time: 30, price: 40 },
    { name: "Pakiet przed ślubem", desc: "Strzyżenie, broda i stylizacja na wielki dzień", time: 90, price: 120, tag: "Na ślub" },
  ],
  currency: "zł",

  // Zespół PRZYKŁADOWY
  anyBarber: "Dowolna barberka",
  team: [
    { name: "Natalia", role: "Barberka, świetna z dziećmi" },
    { name: "Kinga", role: "Barberka, fade i broda" },
  ],

  reviews: [
    { text: "Pakiet przed ślubem zarezerwowany online, wszystko gotowe na czas.", author: "Przykładowa opinia" },
    { text: "Syn pierwszy raz siedział spokojnie przy strzyżeniu. Wrócimy.", author: "Przykładowa opinia" },
    { text: "Zapis przez stronę w minutę, bez dzwonienia. Fade jak trzeba.", author: "Przykładowa opinia" },
  ],

  gallery: [
    "https://images.unsplash.com/photo-1622296089863-eb7fc530daa8?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1517832606299-7ae9b720a186?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=900&q=80",
  ],

  hours: { 0: null, 1: ["08:30", "17:30"], 2: ["08:30", "17:30"], 3: ["08:30", "17:30"], 4: ["08:30", "17:30"], 5: ["08:30", "17:30"], 6: ["08:30", "14:00"] },

  contacts: {
    address: "ul. Przykładowa 1",
    place: "",
    city: "22-400 Zamość",
    phone: "000 000 000",
    phoneRaw: "+48000000000",
    mapsQuery: "Rynek Wielki, Zamość",
  },
};
