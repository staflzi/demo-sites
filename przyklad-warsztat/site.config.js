/*
 * ===== ПРИМЕР ДЛЯ ВИТРИНЫ: автосервис (обезличенная копия) =====
 * Название, адрес, телефон, оценка и отзывы ВЫДУМАННЫЕ. Фото — Unsplash.
 * Кнопки звонка/SMS перехватывает ../wspolne/demo-guard.js.
 */
const SITE = {
  demo: true,
  demoText: "Przykładowa strona dla warsztatu. Nazwa, ceny, zdjęcia, ocena i opinie są przykładowe.",
  demoAuthor: "",
  ownerPitch: [
    "Klient opisuje usterkę i auto, zanim zadzwoni",
    "Marka, rocznik i objawy przychodzą od razu w SMS-ie",
    "Kosztorys i telefon przed dopłatą widać jako Twój atut",
    "Cennik podstawowych usług odpowiada na pytanie „ile to kosztuje?”",
    "Zmiany w cenniku robię za Ciebie, bez logowania",
  ],
  schemaType: "AutoRepair",

  name: "Twój Warsztat",
  owner: "",
  eyebrow: "Warsztat samochodowy · Zamość",
  titleLines: ["Auto naprawione.", "Bez niespodzianek", "na rachunku."],
  titleAccentLine: 1,
  heroText: "Najpierw diagnostyka i kosztorys, potem naprawa. Jeśli w trakcie wyjdzie coś nowego, dzwonimy, zanim cokolwiek dołożymy.",
  heroImage: "https://images.unsplash.com/photo-1625047509168-a7026f36de04?auto=format&fit=crop&w=1300&h=1000&q=80",

  rating: { value: "4,8", count: 140, source: "Google" },

  colors: { accent: "#ffc21a", onAccent: "#121417", ink: "#121417", graphite: "#1b1e22", bg: "#f2f1ee", surface: "#ffffff", muted: "#6c7078" },

  // Pasek z obietnicami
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
    { text: "Kosztorys dostałem przed naprawą, rachunek był taki sam. Tak powinno być wszędzie.", author: "Przykładowa opinia" },
    { text: "Opisałem usterkę przez stronę wieczorem, rano już był termin.", author: "Przykładowa opinia" },
    { text: "Wszystko wytłumaczone po ludzku i wpisane do książki serwisowej.", author: "Przykładowa opinia" },
  ],

  gallery: ["1619642751034-765dfdf7c58e", "1486262715619-67b85e0b08d3", "1487754180451-c456f719a1fc", "1530046339160-ce3e530c7d2f"],

  hours: { 0: null, 1: ["08:00", "17:00"], 2: ["08:00", "17:00"], 3: ["08:00", "17:00"], 4: ["08:00", "17:00"], 5: ["08:00", "17:00"], 6: null },

  contacts: {
    address: "ul. Przykładowa 1",
    city: "22-400 Zamość",
    phone: "000 000 000",
    phoneRaw: "+48000000000",
    mapsQuery: "Rynek Wielki, Zamość",
  },
};
