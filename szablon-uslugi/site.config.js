/*
 * ===== ШАБЛОН: местные услуги (по умолчанию клининг) =====
 * Демо для клиента за 15–20 минут:
 *   1. Скопируй папку szablon-uslugi в demos/<имя-клиента>/
 *   2. Поменяй данные ниже. Калькулятор (calc) настраивается под любую услугу с ценой за м²:
 *      клининг, мойка окон, покраска, укладка плитки.
 *   3. Пустой contacts.phoneRaw = кнопки звонка в демо показывают подсказку и никуда не звонят.
 * Боевой сайт (после оплаты):
 *   - demo: false
 *   - удалить строку <meta name="robots" content="noindex, nofollow"> в index.html
 *   - leadEndpoint: "/api/lead" (заявки в Telegram, см. ../../cloudflare-start/README.md)
 */
const SITE = {
  demo: true,
  demoText: "Przykładowa strona firmy usługowej. Nazwa, ceny, zdjęcia i opinie są przykładowe.",
  ownerPitch: [
    "Klient sam liczy cenę, zanim zadzwoni",
    "Zgłoszenie przychodzi z metrażem, dodatkami i adresem",
    "Mniej telefonów z pytaniem „ile to kosztuje?”",
    "Strona pokazuje się w Google na „sprzątanie + miasto”",
    "Ceny w kalkulatorze zmieniam za Ciebie",
  ],

  name: "Twoja Firma",
  tagline: "sprzątanie mieszkań i biur",
  city: "Zamość",
  eyebrow: "Sprzątanie mieszkań i biur · Zamość i okolice",
  heroTitle: "Czyste mieszkanie *bez Twojego wysiłku*",
  heroText: "Przyjeżdżamy z własnym sprzętem i środkami. Cenę znasz przed wizytą, a po sprzątaniu sprawdzamy wszystko razem z Tobą.",
  heroImage: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1100&q=80",
  promises: ["Własne środki i sprzęt", "Cena znana przed wizytą", "Terminy także w soboty"],

  // Prawdziwa ocena z Google, np. { value: "4,9", count: 80, source: "Google" }. null = ukryte.
  rating: null,
  // "/api/lead" na Cloudflare Pages = zgłoszenia trafiają do Telegrama. Puste = SMS / WhatsApp.
  leadEndpoint: "",

  // ceny PRZYKŁADOWE
  calc: {
    types: [
      { id: "standard", name: "Standardowe", text: "Kurze, podłogi, kuchnia i łazienka", perM2: 4, min: 150, m2PerHour: 30 },
      { id: "general", name: "Generalne", text: "Dokładnie wszystko, także szafki i fugi", perM2: 6.5, min: 250, m2PerHour: 18 },
      { id: "remont", name: "Po remoncie", text: "Pył, resztki farby, fugi i silikonu", perM2: 9, min: 350, m2PerHour: 12 },
    ],
    area: { min: 20, max: 200, step: 5, start: 50, unit: "m²" },
    extras: [
      { id: "okna", name: "Mycie okien (do 5 szt.)", price: 80, minutes: 60 },
      { id: "lodowka", name: "Wnętrze lodówki", price: 40, minutes: 30 },
      { id: "piekarnik", name: "Wnętrze piekarnika", price: 50, minutes: 40 },
      { id: "balkon", name: "Balkon lub taras", price: 40, minutes: 30 },
      { id: "prasowanie", name: "Prasowanie (1 h)", price: 45, minutes: 60 },
    ],
    freq: [
      { id: "once", name: "Jednorazowo", discount: 0 },
      { id: "2w", name: "Co 2 tygodnie", discount: 10 },
      { id: "1w", name: "Co tydzień", discount: 15 },
    ],
    note: "Cena orientacyjna. Dokładną potwierdzimy przed wizytą, bez dopłat na miejscu.",
  },

  services: [
    { icon: "home", name: "Mieszkania i domy", text: "Regularnie albo jednorazowo, także przed świętami.", price: "od 150 zł" },
    { icon: "office", name: "Biura i lokale", text: "Po godzinach pracy, z umową na stałe sprzątanie.", price: "wycena" },
    { icon: "brush", name: "Po remoncie", text: "Usuwamy pył i zabrudzenia budowlane.", price: "od 350 zł" },
    { icon: "window", name: "Mycie okien", text: "Szyby, ramy i parapety, także na wysokości.", price: "od 15 zł / okno" },
    { icon: "sofa", name: "Pranie tapicerki", text: "Kanapy, fotele i materace na mokro.", price: "od 120 zł" },
    { icon: "key", name: "Przed wynajmem", text: "Mieszkanie gotowe na nowego lokatora.", price: "od 200 zł" },
  ],

  steps: [
    { title: "Liczysz cenę", text: "W kalkulatorze albo przez telefon. Cenę znasz od razu." },
    { title: "Ustalamy termin", text: "Oddzwaniamy w ciągu godziny i potwierdzamy dzień." },
    { title: "Sprzątamy", text: "Na koniec sprawdzamy wszystko razem z Tobą." },
  ],

  reviews: [
    { text: "Mieszkanie po remoncie wyglądało jak nowe. Ekipa punktualna, cena taka jak w kalkulatorze.", author: "Przykładowa opinia" },
    { text: "Zamówiłam sprzątanie przed świętami dla rodziców. Wszystko ustalone w 10 minut.", author: "Przykładowa opinia" },
    { text: "Sprzątają nasze biuro co tydzień od pół roku. Zero problemów.", author: "Przykładowa opinia" },
  ],

  faq: [
    { q: "Czy muszę mieć swoje środki czystości?", a: "Nie. Przywozimy własne środki, odkurzacz i mopy. Jeśli wolisz swoje, użyjemy Twoich." },
    { q: "Czy muszę być w domu?", a: "Nie musisz. Wiele osób zostawia klucze, a po sprzątaniu wysyłamy zdjęcia." },
    { q: "Jak płacę?", a: "Gotówką, BLIK-iem albo przelewem po sprzątaniu." },
    { q: "Co jeśli coś mi się nie spodoba?", a: "Poprawiamy od razu albo przyjeżdżamy ponownie bez dodatkowej opłaty." },
  ],

  area: ["Zamość", "Szczebrzeszyn", "Łabunie", "Sitno", "Skierbieszów", "Zwierzyniec"],

  gallery: [
    "https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=900&q=80",
  ],

  // 0 = niedziela. null = zamknięte.
  hours: { 0: null, 1: ["08:00", "18:00"], 2: ["08:00", "18:00"], 3: ["08:00", "18:00"], 4: ["08:00", "18:00"], 5: ["08:00", "18:00"], 6: ["09:00", "15:00"] },

  contacts: {
    phone: "",        // np. "500 600 700"
    phoneRaw: "",     // np. "+48500600700"
    whatsapp: "",     // np. "48500600700" (bez +)
    email: "",
  },
};
