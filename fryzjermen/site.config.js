/*
 * ===== ДАННЫЕ КЛИЕНТА (барбер-шаблон) =====
 * Новый барбершоп / парикмахерская = меняешь только этот файл.
 * Реальные данные взяты из Google Maps (адрес, часы, телефон, рейтинг, отзывы).
 * Цены и фото — ПРИМЕРНЫЕ, клиент заменит своими.
 */
const SITE = {
  demo: true, // показывает плашку «wersja demonstracyjna». Убрать, когда клиент купит.
  demoAuthor: "", // твоё имя/контакт для плашки, например "Aleksander · tel. 000 000 000"
  ownerGreeting: "Panie Piotrze", // личное обращение в плашке демо ("" = без него)
  // Карточка «Dla właściciela» (только в демо): что владелец получает. Без обещаний выручки.
  ownerPitch: [
    "Klienci zapisują się sami, bez dzwonienia w trakcie strzyżenia",
    "Cennik i godziny otwarcia widać od razu w Google",
    "Jeden link do wrzucenia w bio i na wizytówkę",
    "Działa na każdym telefonie, bez instalowania aplikacji",
    "Zmiany w cenniku robię za Pana, bez logowania i paneli",
  ],
  schemaType: "HairSalon", // для Google: HairSalon / BeautySalon / Restaurant / CafeOrCoffeeShop / AutoRepair / Florist

  name: "FryzjerMen",
  owner: "Piotr Lipczyński",
  tagline: "Klasyczne strzyżenie męskie w Zamościu",
  heroText: "Strzyżenie, broda i golenie brzytwą w Galerii przy Wieży. Zarezerwuj termin online, bez dzwonienia w trakcie pracy.",
  heroImage: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1800&q=80",

  rating: { value: "4,9", count: 213, source: "Google" },

  colors: {
    accent: "#c8a165",
    accentDark: "#a8834a",
    bg: "#0f0e0d",
    surface: "#1a1816",
    ink: "#f3ede4",
    muted: "#a89f93",
  },

  // Cennik — PRZYKŁADOWY (do uzupełnienia przez salon)
  services: [
    { name: "Strzyżenie męskie", desc: "Konsultacja, mycie, strzyżenie, stylizacja", time: 45, price: 60 },
    { name: "Strzyżenie + broda", desc: "Pełny pakiet: włosy i trymowanie brody", time: 75, price: 95, tag: "Najczęściej wybierane" },
    { name: "Trymowanie brody", desc: "Konturowanie, gorący ręcznik, olejek", time: 30, price: 45 },
    { name: "Golenie brzytwą", desc: "Klasyczne golenie na gorąco", time: 40, price: 55 },
    { name: "Strzyżenie maszynką", desc: "Jedna długość na całej głowie", time: 25, price: 40 },
    { name: "Strzyżenie juniora", desc: "Dla chłopców do 15 lat", time: 35, price: 45 },
  ],
  currency: "zł",

  team: [
    { name: "Piotr", role: "Właściciel, fryzjer męski" },
    { name: "Maciej", role: "Fryzjer, broda i fade" },
    { name: "Kasia", role: "Fryzjerka" },
  ],

  // Krótkie fragmenty prawdziwych opinii z Google Maps
  reviews: [
    { text: "Wysoka klasa pod każdym względem. Jestem pełen podziwu.", author: "Opinia z Google" },
    { text: "Mój nastolatek w końcu jest zadowolony z cięcia. Pełen profesjonalizm.", author: "Opinia z Google" },
    { text: "Miejsce nr 1 na mapie Zamościa. Niezmiennie polecam od kilku lat.", author: "Opinia z Google" },
  ],

  gallery: [
    "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=900&q=80",
  ],

  // 0 = niedziela ... 6 = sobota; null = zamknięte
  hours: {
    0: null,
    1: ["09:00", "17:00"],
    2: ["09:00", "17:00"],
    3: ["09:00", "17:00"],
    4: ["09:00", "17:00"],
    5: ["09:00", "17:00"],
    6: ["08:00", "14:00"],
  },

  contacts: {
    address: "Partyzantów 74/13",
    place: "Galeria przy Wieży",
    city: "22-400 Zamość",
    phone: "696 728 666",
    phoneRaw: "+48696728666",
    mapsQuery: "FryzjerMen Piotr Lipczyński, Partyzantów 74, Zamość",
  },
};
