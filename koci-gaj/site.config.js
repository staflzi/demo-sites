/*
 * ===== ДАННЫЕ КЛИЕНТА (шаблон кафе с котами) =====
 * Реальные данные: Google Maps (адрес, часы, телефон, рейтинг, отзывы) и Facebook (e-mail, кошка Czarna, акция «głaskanie za free»).
 * Меню, цены, правила, остальные коты и фото — ПРИМЕРНЫЕ.
 */
const SITE = {
  demo: true,
  demoText: "Wersja demonstracyjna strony dla Kawiarni Koci Gaj. Menu, ceny, zasady i imiona kotów (oprócz Czarnej) są przykładowe.",
  demoAuthor: "",
  ownerPitch: [
    "Goście znają zasady wizyty u kotów, zanim przyjdą",
    "Rezerwacja stolika z telefonu, bez pisania na Messengerze",
    "Menu z cenami widać w Google, zanim ktoś wyjdzie z domu",
    "Każdy kot ma swoją wizytówkę i historię, którą można pokazać",
    "Nowe koty, ciasta i ceny dodaję za Was, bez logowania",
  ],
  schemaType: "CafeOrCoffeeShop",

  name: "Koci Gaj",
  eyebrow: "Kawiarnia z kotami · Zamość",
  titleWords: ["Kawa,", "sernik", "i", "mruczenie"],
  titleAccent: "mruczenie",
  heroText: "Kawiarnia urządzona jak leśny gaj, w której między drzewami mieszkają koty z historią. Przyjdź na kawę, sernik, z książką albo na randkę.",
  heroImage: "1514888286974-6c03e2ca1dba",

  rating: { value: "4,9", count: 184, source: "Google" },

  // Kolory wzięte ze zdjęć wnętrza: las na ścianach, gałęzie, drewno, lampiony
  colors: { forest: "#24382a", moss: "#5d7d4b", leaf: "#a9c48a", wood: "#8a5a36", lantern: "#f2b84b", bg: "#f4efe3", surface: "#fbf8f1", ink: "#2a2622", muted: "#75705f" },

  // Paski: wzięte z opinii gości (prawdziwe)
  ribbon: ["Sernik, który chwalą goście", "Koty z historią", "Cisza i książki do czytania", "Idealne na randkę", "Wcale nie drogo"],

  // Koty: Czarna jest prawdziwa (z Facebooka), reszta PRZYKŁADOWA
  cats: [
    { name: "Czarna", fur: "#2b2522", eyes: "#f2c84b", likes: "szefowa kawiarni, poleca się na Black Friday", real: true },
    { name: "Frak", fur: "#2b2522", muzzle: "#f6f2ea", eyes: "#9cc56b", likes: "drzemki w drewnianej skrzynce z poduszką" },
    { name: "Mgiełka", fur: "#9aa0a6", eyes: "#e9b44c", likes: "ciche kąty i czytanie z gośćmi" },
    { name: "Łatka", fur: "#f4ede4", patch: "#2b2522", eyes: "#6fa8dc", likes: "zabawy wędką i wspinanie po linach" },
  ],

  rules: [
    { icon: "🧼", title: "Myjemy ręce", text: "Przy wejściu, zanim przywitamy się z kotami." },
    { icon: "😴", title: "Śpiących nie budzimy", text: "Kot przyjdzie sam, kiedy będzie miał ochotę." },
    { icon: "🍰", title: "Nie dokarmiamy", text: "Ciasto jest dla gości, koty mają swoją dietę." },
    { icon: "🤲", title: "Głaszczemy, nie nosimy", text: "Nie podnosimy kotów na ręce." },
    { icon: "📷", title: "Zdjęcia bez flesza", text: "Lampa błyskowa straszy kocie oczy." },
    { icon: "🧒", title: "Dzieci z opiekunem", text: "Młodsi goście głaszczą razem z dorosłym." },
  ],

  currency: "zł",
  menu: [
    { category: "Kawa", items: [
      { name: "Espresso", desc: "Pojedyncze / podwójne", price: 9 },
      { name: "Cappuccino", desc: "Z mlekiem albo napojem roślinnym", price: 14 },
      { name: "Latte z syropem", desc: "Karmel, wanilia, orzech", price: 16 },
      { name: "Kocia mocha", desc: "Espresso, czekolada, mleko, bita śmietana", price: 18, tag: "Firmowa" },
    ]},
    { category: "Ciasta", items: [
      { name: "Sernik", desc: "Domowy, kremowy", price: 15, tag: "Hit gości" },
      { name: "Szarlotka na ciepło", desc: "Z gałką lodów", price: 16 },
      { name: "Brownie", desc: "Czekoladowe, wilgotne", price: 13 },
    ]},
    { category: "Inne", items: [
      { name: "Herbata liściasta", desc: "Czarna, zielona, owocowa", price: 11 },
      { name: "Gorąca czekolada", desc: "Gęsta, z piankami", price: 15 },
      { name: "Lemoniada", desc: "Cytrynowa / malinowa", price: 13 },
    ]},
  ],

  gallery: ["1573865526739-10659fec78a5", "1533134242443-d4fd215305ad", "1529778873920-4da4926a72c2", "1509042239860-f550ce710b93", "1511044568932-338cba0ad803"],

  reviews: [
    { text: "Nie wiem, czy kiedykolwiek w życiu jadłam lepszy sernik.", author: "Opinia z Google" },
    { text: "Kotki są cudowne, zadbane i chętne do głaskania.", author: "Opinia z Google" },
    { text: "Bardzo cicho i dobra kawa. Są nawet książki do czytania.", author: "Opinia z Google" },
  ],

  hours: { 0: ["12:00", "20:00"], 1: null, 2: ["12:00", "20:00"], 3: ["12:00", "20:00"], 4: ["12:00", "20:00"], 5: ["12:00", "20:00"], 6: ["12:00", "20:00"] },
  reservation: { maxGuests: 8, lastBeforeClose: 60 },

  contacts: {
    address: "Spadek 43A",
    cityLine: "22-400 Zamość",
    phone: "736 858 984",
    phoneRaw: "+48736858984",
    email: "kawiarniakocigaj@gmail.com",
    mapsQuery: "Kawiarnia KOCI GAJ, Spadek 43A, Zamość",
  },
};
