/*
 * ===== ДАННЫЕ КЛИЕНТА (шаблон автосервиса) =====
 * Реальные данные из Google Maps: адрес, часы, телефон, рейтинг, отзывы, имя владельца (Pan Kamil).
 * Цены и фото — ПРИМЕРНЫЕ.
 */
const SITE = {
  demo: true,
  demoText: "Wersja demonstracyjna strony dla KM SERWIS. Ceny i zdjęcia są przykładowe.",
  demoAuthor: "",
  ownerPitch: [
    "Klient opisuje usterkę i auto, zanim zadzwoni",
    "Marka, rocznik i objawy przychodzą od razu w SMS-ie",
    "Kosztorys i telefon przed dopłatą widać jako Wasz atut",
    "Cennik podstawowych usług odpowiada na pytanie „ile to kosztuje?”",
    "Zmiany w cenniku robię za Pana, bez logowania",
  ],
  schemaType: "AutoRepair",

  name: "KM SERWIS",
  owner: "Kamil Maguła",
  eyebrow: "Warsztat samochodowy · Zamość",
  titleLines: ["Auto naprawione.", "Bez niespodzianek", "na rachunku."],
  titleAccentLine: 1,
  heroText: "Najpierw diagnostyka i kosztorys, potem naprawa. Jeśli w trakcie wyjdzie coś nowego, dzwonimy, zanim cokolwiek dołożymy.",
  heroImage: "https://images.unsplash.com/photo-1625047509168-a7026f36de04?auto=format&fit=crop&w=1300&h=1000&q=80",

  rating: { value: "4,7", count: 159, source: "Google" },

  colors: { accent: "#ffc21a", onAccent: "#121417", ink: "#121417", graphite: "#1b1e22", bg: "#f2f1ee", surface: "#ffffff", muted: "#6c7078" },

  // Pasek z obietnicami — wzięte z opinii klientów (prawdziwe)
  promises: ["Kosztorys przed naprawą", "Telefon przed każdą dopłatą", "Tłumaczymy usterki po ludzku", "Szybkie terminy", "Wpis do książki serwisowej"],

  steps: [
    { title: "Zgłoszenie", text: "Opisujesz objawy przez formularz albo telefon. Ustalamy termin." },
    { title: "Diagnostyka", text: "Sprawdzamy auto, także komputerowo, i szukamy przyczyny." },
    { title: "Kosztorys", text: "Dostajesz wycenę. Naprawiamy dopiero, gdy ją zaakceptujesz." },
    { title: "Odbiór", text: "Tłumaczymy, co zostało zrobione, i robimy wpis do książki serwisowej." },
  ],

  // Usługi — ceny PRZYKŁADOWE (robocizna)
  services: [
    { icon: "oil", name: "Wymiana oleju i filtrów", price: "od 80 zł" },
    { icon: "scan", name: "Diagnostyka komputerowa", price: "od 100 zł" },
    { icon: "brake", name: "Hamulce: klocki i tarcze", price: "od 150 zł" },
    { icon: "battery", name: "Akumulator z adaptacją", price: "od 60 zł" },
    { icon: "snow", name: "Serwis klimatyzacji", price: "od 199 zł" },
    { icon: "spring", name: "Zawieszenie", price: "wycena" },
    { icon: "belt", name: "Rozrząd", price: "wycena" },
    { icon: "check", name: "Sprawdzenie auta przed zakupem", price: "od 150 zł" },
  ],

  problems: ["Hamulce", "Silnik", "Kontrolka na desce", "Klimatyzacja", "Zawieszenie", "Olej / przegląd", "Akumulator", "Inne"],

  reviews: [
    { text: "Właściciel bardzo miły, dokładnie tłumaczy wszystkie usterki, bez problemu wysyła kosztorysy.", author: "Opinia z Google" },
    { text: "Młodzi ludzie robią dobrze i nie oszukują.", author: "Opinia z Google" },
    { text: "Pan Kamil założył książkę serwisową, czego u poprzedniego mechanika przez 20 lat nie było.", author: "Opinia z Google" },
  ],

  gallery: ["1619642751034-765dfdf7c58e", "1486262715619-67b85e0b08d3", "1487754180451-c456f719a1fc", "1530046339160-ce3e530c7d2f"],

  hours: { 0: null, 1: ["08:00", "17:00"], 2: ["08:00", "17:00"], 3: ["08:00", "17:00"], 4: ["08:00", "17:00"], 5: ["08:00", "17:00"], 6: null },

  contacts: {
    address: "Promienna 5",
    city: "22-400 Zamość",
    phone: "508 080 666",
    phoneRaw: "+48508080666",
    mapsQuery: "KM SERWIS Kamil Maguła, Promienna 5, Zamość",
  },
};
