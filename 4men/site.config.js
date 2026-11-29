/*
 * ===== ДАННЫЕ КЛИЕНТА: 4Men Barber Shop =====
 * Реальные данные: Google Maps (адрес, часы, телефон, рейтинг, отзывы) и Facebook (список услуг).
 * Из отзывов: барберы — девушки, барберка Patrycja отлично ладит с детьми, стрижка + борода перед свадьбой.
 * Цены, длительность и фото — ПРИМЕРНЫЕ.
 */
const SITE = {
  demo: true,
  demoAuthor: "",
  ownerGreeting: "", // imię właścicielki nieznane; zostaje ogólny pasek demo
  ownerPitch: [
    "Klienci zapisują się sami, bez dzwonienia w trakcie strzyżenia",
    "Cennik usług widać od razu w Google, a nie tylko listę na Facebooku",
    "Rodzice widzą, że dzieci są tu mile widziane",
    "Pakiet przed ślubem jako osobna, łatwa do znalezienia usługa",
    "Zmiany w cenniku robię za Panią, bez logowania",
  ],
  schemaType: "BarberShop",

  name: "Salon Fryzjerski 4Men Barber Shop",
  logoMain: "4",
  logoAccent: "Men",
  eyebrow: "Barber shop · golenie i strzyżenie · Zamość",
  titleLines: ["Męskie strzyżenie", "w kobiecych rękach"],
  heroText: "Fade, klasyczne cięcia, broda i golenie brzytwą. Dziewczyny od lat wiedzą, jak to zrobić dobrze, także z najmłodszymi klientami. Zarezerwuj termin online.",
  heroImage: "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=1600&q=80",

  rating: { value: "4,8", count: 523, source: "Google" },

  colors: { accent: "#d0303b", accentDark: "#a8222c", bg: "#f7f4ee", surface: "#ffffff", ink: "#1c2a4a", muted: "#6a7088" },

  // Usługi z opisu na Facebooku (prawdziwe), ceny i czas PRZYKŁADOWE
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

  // Imię Patrycji z opinii (prawdziwe); pozostałe miejsca w zespole uzupełni salon
  anyBarber: "Dowolna barberka",
  team: [
    { name: "Patrycja", role: "Barberka, świetna z dziećmi" },
  ],

  reviews: [
    { text: "Strzyżenie i broda ogarnięte perfekcyjnie tuż przed moim ślubem.", author: "Opinia z Google" },
    { text: "Barberka Patrycja doskonale radzi sobie także z małymi dziećmi.", author: "Opinia z Google" },
    { text: "Profesjonalne podejście, miła atmosfera i piękny efekt końcowy.", author: "Opinia z Google" },
  ],

  gallery: [
    "https://images.unsplash.com/photo-1622296089863-eb7fc530daa8?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1517832606299-7ae9b720a186?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=900&q=80",
  ],

  hours: { 0: null, 1: ["08:30", "17:30"], 2: ["08:30", "17:30"], 3: ["08:30", "17:30"], 4: ["08:30", "17:30"], 5: ["08:30", "17:30"], 6: ["08:30", "14:00"] },

  contacts: {
    address: "Marszałka Józefa Piłsudskiego 35",
    place: "",
    city: "22-400 Zamość",
    phone: "783 644 154",
    phoneRaw: "+48783644154",
    mapsQuery: "Salon Fryzjerski 4Men Barber Shop, Piłsudskiego 35, Zamość",
  },
};
