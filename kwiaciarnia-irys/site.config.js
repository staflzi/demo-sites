/*
 * ===== ДАННЫЕ КЛИЕНТА (шаблон цветочного магазина) =====
 * Новый цветочный магазин = меняешь только этот файл.
 * Реальные данные из Google Maps: адрес, часы, телефон, рейтинг, отзывы, имя флористки (Pani Zosia).
 * Букеты, цены и фото — ПРИМЕРНЫЕ.
 */
const SITE = {
  demo: true,
  demoText: "Wersja demonstracyjna strony dla Kwiaciarni Irys. Bukiety, ceny i zdjęcia są przykładowe.",
  demoAuthor: "",
  ownerPitch: [
    "Klient wybiera bukiet i budżet z telefonu, bez długiej rozmowy",
    "Treść bileciku i data dostawy przychodzą od razu w SMS-ie",
    "Rodziny w żałobie widzą proste opcje i ceny, bez fachowych słów",
    "Zdjęcie-inspiracja do wianka czy bukietu jednym przyciskiem",
    "Nowe bukiety i ceny zmieniam za Panią, bez logowania",
  ],
  schemaType: "Florist",

  name: "Kwiaciarnia Irys",
  logoAccent: "Irys",
  eyebrow: "Kwiaciarnia w Zamościu",
  tagline: "Kwiaty, które mówią więcej",
  taglineAccent: "więcej",
  heroText: "Świeże kwiaty i bukiety układane od ręki. Na urodziny, rocznicę, ślub i na trudne chwile. Zamów z telefonu, odbierz w kwiaciarni albo z dostawą.",
  heroImage: "https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=1100&h=1300&q=80",
  heroImage2: "https://images.unsplash.com/photo-1520763185298-1b434c919102?auto=format&fit=crop&w=500&h=500&q=80",
  floristName: "Pani Zosia",

  rating: { value: "4,7", count: 185, source: "Google" },

  colors: {
    accent: "#c4798f",   // przygaszony róż
    accentDark: "#ad6379",
    onAccent: "#ffffff",
    sage: "#93a88b",     // jasna szałwia
    bg: "#fcf6f4",       // bardzo jasny róż
    surface: "#ffffff",
    ink: "#57414c",      // miękka śliwka (zamiast prawie czarnej)
    muted: "#a08f97",
  },

  occasions: ["Wszystkie", "Urodziny", "Rocznica", "Ślub", "Podziękowanie", "Bez okazji"],

  // Bukiety — PRZYKŁADOWE
  currency: "zł",
  bouquets: [
    { name: "Pudrowe piwonie", desc: "Piwonie, róże ogrodowe, eukaliptus", price: 149, img: "1527061011665-3652c757a4d4", tags: ["Rocznica", "Ślub"] },
    { name: "Ogród po deszczu", desc: "Bogata kompozycja sezonowa", price: 189, img: "1487530811176-3780de880c2d", tags: ["Urodziny", "Rocznica"], hit: true },
    { name: "Tulipanowy uśmiech", desc: "15 tulipanów w kolorze różu", price: 79, img: "1561181286-d3fee7d55364", tags: ["Urodziny", "Podziękowanie", "Bez okazji"] },
    { name: "Słoneczny bukiet", desc: "Słoneczniki i polne dodatki w papierze", price: 99, img: "1567696153798-9111f9cd3d0d", tags: ["Urodziny", "Podziękowanie", "Bez okazji"] },
    { name: "Serce z kwiatów", desc: "Kompozycja w kształcie serca", price: 249, img: "1526047932273-341f2a7631f9", tags: ["Rocznica", "Ślub"] },
    { name: "Same słoneczniki", desc: "7 dużych słoneczników", price: 69, img: "1455659817273-f96807779a8a", tags: ["Podziękowanie", "Bez okazji"] },
  ],

  // Kwiaty na pogrzeb — prosto, bez fachowych słów
  funeral: [
    { name: "Wiązanka", text: "Kwiaty związane razem, kładzie się je na grobie. Najczęstszy wybór od rodziny i znajomych.", price: "od 150 zł" },
    { name: "Wieniec", text: "Okrągła kompozycja na stelażu, zwykle od najbliższej rodziny lub zakładu pracy.", price: "od 280 zł" },
    { name: "Kompozycja na trumnę", text: "Duży układ kwiatów kładziony na wieku trumny. Zamawia go zwykle najbliższa rodzina.", price: "od 450 zł" },
  ],

  reviews: [
    { text: "Przepiękny bukiet zrobiony od ręki i przemiła obsługa! Świeże kwiaty.", author: "Opinia z Google" },
    { text: "Efekt końcowy zdecydowanie przerósł moje oczekiwania.", author: "Opinia z Google, o wianku od Pani Zosi" },
    { text: "Duży wybór kwiatów, z których są tworzone piękne kompozycje.", author: "Opinia z Google" },
  ],

  // 0 = niedziela ... 6 = sobota
  hours: {
    0: ["09:00", "14:00"],
    1: ["08:00", "18:00"],
    2: ["08:00", "18:00"],
    3: ["08:00", "18:00"],
    4: ["08:00", "18:00"],
    5: ["08:00", "18:00"],
    6: ["08:00", "17:00"],
  },

  order: { budgetMin: 50, budgetMax: 400, budgetStep: 10, budgetDefault: 120 },

  contacts: {
    address: "Marszałka Józefa Piłsudskiego 4c",
    city: "22-400 Zamość",
    phone: "509 670 077",
    phoneRaw: "+48509670077",
    mapsQuery: "Kwiaciarnia Irys, Piłsudskiego 4c, Zamość",
  },
};
