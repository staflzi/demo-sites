/*
 * ===== ДАННЫЕ КЛИЕНТА (шаблон кондитерской / кафе с тортами) =====
 * Реальные данные: Google Maps (2 адреса, часы, телефоны, рейтинги, отзывы) и Facebook
 * (владелицы Ewelina i Barbara, «od 10 lat», заказы к праздникам, пряничные мастерские для групп).
 * Цены, фото и детали мастерских — ПРИМЕРНЫЕ.
 */
const SITE = {
  demo: true,
  demoText: "Wersja demonstracyjna strony dla Poezji Smaku. Ceny i zdjęcia są przykładowe.",
  demoAuthor: "",
  ownerPitch: [
    "Zamówienia na torty przychodzą z datą, porcjami, smakiem i opisem w jednym SMS-ie",
    "Przedszkola zapisują grupy na warsztaty piernikowe bez telefonów",
    "Obie lokalizacje, godziny i menu widać od razu w Google",
    "Mniej nieporozumień: klient opisuje motyw i może dosłać zdjęcie inspiracji",
    "Nowe ciasta i ceny dodaję za Panie, bez logowania",
  ],

  name: "Poezja Smaku",
  eyebrow: "Cukiernia i kawiarnia w Zamościu · od 10 lat",
  titleLines: ["Ciasta z serca,", "z Zamościa"],
  heroText: "Domowe ciasta, serniki na każdy gust, torty na wesela i komunie, dobra kawa i letni ogródek. Zamów tort z telefonu albo wpadnij na kawałek szarlotki na ciepło.",
  heroImage: "1565958011703-44f9829ba187",
  owners: "Ewelina i Barbara",

  colors: { cream: "#fbf6ec", ochre: "#d9a441", terracotta: "#c8714f", leaf: "#6b8f4e", berry: "#d6456b", ink: "#3e2f25", muted: "#8a7666", surface: "#fffdf8" },

  locations: [
    { key: "kawiarnia", name: "Cukiernio-Kawiarnia", address: "Lipska 59A", phone: "600 650 677", phoneRaw: "+48600650677", note: "kawa, ciasta, pizza, lody i ogródek", rating: "4,6", count: 168,
      hours: { 0: ["10:00", "21:00"], 1: ["09:00", "21:00"], 2: ["09:00", "21:00"], 3: ["09:00", "21:00"], 4: ["09:00", "21:00"], 5: ["09:00", "21:00"], 6: ["09:00", "21:00"] } },
    { key: "pracownia", name: "Pracownia Cukiernicza", address: "Lubelska 48", phone: "886 094 504", phoneRaw: "+48886094504", note: "torty na zamówienie i odbiór ciast", rating: "4,7", count: 145,
      hours: { 0: null, 1: ["09:00", "17:00"], 2: ["09:00", "17:00"], 3: ["09:00", "17:00"], 4: ["09:00", "17:00"], 5: ["09:00", "17:00"], 6: ["09:00", "15:00"] } },
  ],
  email: "poezjasmaku111@op.pl",

  // Menu: nazwy z opinii gości (prawdziwe), ceny PRZYKŁADOWE
  currency: "zł",
  menu: [
    { category: "Serniki", items: [
      { name: "Sernik Oreo", price: 14, tag: "Ulubiony" }, { name: "Sernik karmelowy", price: 14 },
      { name: "Sernik orzechowy", price: 15 }, { name: "Seromak", price: 14 }, { name: "Sernik cytrynowy", price: 14, tag: "Polecają właścicielki" },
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
    { text: "Ciasta cieszą oko i rozpieszczają podniebienie. Prawdziwa poezja smaku.", author: "Opinia z Google · kawiarnia" },
    { text: "Tort nie był słodki, tak jak chcieliśmy, a cytryna z malinami to był strzał w 10!", author: "Opinia z Google · tort weselny" },
    { text: "Jedyna cukiernia, która zrealizowała zamówienie na ciasta bezglutenowe. Były pyszne.", author: "Opinia z Google · komunia" },
  ],

  gallery: ["1578985545062-69928b1d9587", "1571115177098-24ec42ed204d", "1535141192574-5d4897c12636", "1612203985729-70726954388c", "1533134242443-d4fd215305ad", "1513104890138-7c749659a591"],
};
