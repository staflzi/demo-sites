/*
 * ===== ПРИМЕР ДЛЯ ВИТРИНЫ: кондитерская (обезличенная копия) =====
 * Название, адреса, телефоны, имена, оценки и отзывы ВЫДУМАННЫЕ. Фото — Unsplash.
 * Кнопки звонка/SMS перехватывает ../wspolne/demo-guard.js.
 */
const SITE = {
  demo: true,
  demoText: "Przykładowa strona dla cukierni. Nazwa, ceny, zdjęcia, oceny i opinie są przykładowe.",
  demoAuthor: "",
  ownerPitch: [
    "Zamówienia na torty przychodzą z datą, porcjami, smakiem i opisem w jednym SMS-ie",
    "Przedszkola zapisują grupy na warsztaty piernikowe bez telefonów",
    "Obie lokalizacje, godziny i menu widać od razu w Google",
    "Mniej nieporozumień: klient opisuje motyw i może dosłać zdjęcie inspiracji",
    "Nowe ciasta i ceny dodaję za Ciebie, bez logowania",
  ],

  name: "Twoja Cukiernia",
  eyebrow: "Cukiernia i kawiarnia · Zamość",
  titleLines: ["Ciasta z serca,", "z Zamościa"],
  heroText: "Domowe ciasta, serniki na każdy gust, torty na wesela i komunie, dobra kawa i letni ogródek. Zamów tort z telefonu albo wpadnij na kawałek szarlotki na ciepło.",
  heroImage: "1565958011703-44f9829ba187",
  owners: "Ania i Kasia",

  colors: { cream: "#fbf6ec", ochre: "#d9a441", terracotta: "#c8714f", leaf: "#6b8f4e", berry: "#d6456b", ink: "#3e2f25", muted: "#8a7666", surface: "#fffdf8" },

  locations: [
    { key: "kawiarnia", name: "Cukiernio-Kawiarnia", address: "ul. Przykładowa 1", mapsQuery: "Rynek Wielki, Zamość", phone: "000 000 000", phoneRaw: "+48000000000", note: "kawa, ciasta, pizza, lody i ogródek", rating: "4,8", count: 120,
      hours: { 0: ["10:00", "21:00"], 1: ["09:00", "21:00"], 2: ["09:00", "21:00"], 3: ["09:00", "21:00"], 4: ["09:00", "21:00"], 5: ["09:00", "21:00"], 6: ["09:00", "21:00"] } },
    { key: "pracownia", name: "Pracownia Cukiernicza", address: "ul. Przykładowa 2", mapsQuery: "Rynek Solny, Zamość", phone: "000 000 000", phoneRaw: "+48000000000", note: "torty na zamówienie i odbiór ciast", rating: "4,9", count: 85,
      hours: { 0: null, 1: ["09:00", "17:00"], 2: ["09:00", "17:00"], 3: ["09:00", "17:00"], 4: ["09:00", "17:00"], 5: ["09:00", "17:00"], 6: ["09:00", "15:00"] } },
  ],
  email: "",

  // Menu i ceny PRZYKŁADOWE
  currency: "zł",
  menu: [
    { category: "Serniki", items: [
      { name: "Sernik Oreo", price: 14, tag: "Ulubiony" }, { name: "Sernik karmelowy", price: 14 },
      { name: "Sernik orzechowy", price: 15 }, { name: "Seromak", price: 14 }, { name: "Sernik cytrynowy", price: 14, tag: "Polecamy" },
    ]},
    { category: "Ciasta", items: [
      { name: "Szarlotka na ciepło z lodami", price: 17, tag: "Hit" }, { name: "Beza z owocami", price: 15 },
      { name: "Ciasto dnia", price: 13 }, { name: "Ciasta bezglutenowe", price: 16 },
    ]},
    { category: "Kawiarnia", items: [
      { name: "Kawa z ziaren", price: 10 }, { name: "Kawa mrożona", price: 15 }, { name: "Gofry", price: 14 },
      { name: "Lody", price: 6 }, { name: "Hot dog domowy", price: 12 },
    ]},
    { category: "Pizza", items: [
      { name: "Pizza z szynką parmeńską i rukolą", price: 39 }, { name: "Pizza z pieczarkami", price: 32 },
      { name: "Pizza fit na spodzie skyrowym", price: 36 }, { name: "Pizza bezglutenowa", price: 38 },
    ]},
  ],

  // Konfigurator tortu
  cake: {
    occasions: [
      { name: "Urodziny", topper: "🎂 Sto lat!" }, { name: "Wesele", topper: "♥ Młodej Parze" },
      { name: "Komunia", topper: "Pamiątka Komunii" }, { name: "Chrzciny", topper: "Witaj na świecie" }, { name: "Bez okazji", topper: "Smacznego!" },
    ],
    flavors: [
      { name: "Cytryna z maliną", sponge: "#f3d77a", cream: "#f6c8d2", berry: "#d6456b" },
      { name: "Czekolada", sponge: "#6b3f2a", cream: "#a8714f", berry: "#3e2f25" },
      { name: "Śmietankowy z truskawką", sponge: "#f1dfb4", cream: "#fff6ef", berry: "#e04a5a" },
      { name: "Orzechowy z karmelem", sponge: "#c79a63", cream: "#e8c79a", berry: "#8a5a2b" },
    ],
    minDaysAhead: 3,
    portionsMin: 8, portionsMax: 60,
  },

  workshops: {
    title: "Warsztaty piernikowe",
    text: "Świąteczne warsztaty dla przedszkoli, klas szkolnych i grup zorganizowanych. Dzieci same ozdabiają pierniki i zabierają je do domu.",
    groups: ["Przedszkole", "Klasa szkolna", "Inna grupa"],
    kidsMin: 5, kidsMax: 30,
  },

  reviews: [
    { text: "Szarlotka na ciepło z lodami to obowiązkowy punkt każdej wizyty w mieście.", author: "Przykładowa opinia" },
    { text: "Tort na urodziny córki zamówiony przez stronę, odebrany na czas i wyglądał jak na zdjęciu.", author: "Przykładowa opinia" },
    { text: "Zapisałam przedszkole na warsztaty piernikowe w dwie minuty. Dzieci zachwycone.", author: "Przykładowa opinia" },
  ],

  gallery: ["1578985545062-69928b1d9587", "1571115177098-24ec42ed204d", "1535141192574-5d4897c12636", "1612203985729-70726954388c", "1533134242443-d4fd215305ad", "1513104890138-7c749659a591"],
};
