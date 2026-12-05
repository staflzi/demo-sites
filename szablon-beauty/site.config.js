/*
 * ===== ШАБЛОН: бьюти-салон или мастер (ногти, брови, ресницы) =====
 * Демо для клиентки за 15–20 минут:
 *   1. Скопируй папку szablon-beauty в demos/<имя-клиентки>/
 *   2. Поменяй данные ниже: название, прайс, фото, часы, контакты.
 *   3. Пустой contacts.phoneRaw = кнопки «Zadzwoń / SMS / WhatsApp» в демо не звонят, а показывают подсказку.
 * Боевой сайт (после оплаты):
 *   - demo: false
 *   - удалить строку <meta name="robots" content="noindex, nofollow"> в index.html
 *   - leadEndpoint: "/api/lead" (заявки в Telegram, см. ../../cloudflare-start/README.md)
 * Фото с Unsplash = примерные. В боевой версии только фото клиентки.
 */
const SITE = {
  demo: true,
  demoText: "Przykładowa strona dla salonu beauty. Nazwa, cennik, zdjęcia i opinie są przykładowe.",
  ownerPitch: [
    "Cennik widać od razu z telefonu, bez przewijania Instagrama",
    "Bon podarunkowy klientka zamawia sama, na święta i urodziny",
    "Prośba o termin przychodzi gotowa: zabieg, dzień, godzina",
    "Strona pokazuje się w Google, a link wstawisz w bio",
    "Zmiany w cenniku robię za Ciebie, bez logowania",
  ],

  name: "Twoje Studio",
  tagline: "paznokcie · brwi · rzęsy",
  city: "Zamość",
  heroScript: "z miłością do detali",
  heroTitle: "Paznokcie, brwi i rzęsy na *każdą okazję*",
  heroText: "Manicure hybrydowy, żel, stylizacja brwi i rzęs. Spokojna atmosfera, sterylne narzędzia i termin, który pasuje Tobie.",
  heroImage: "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1000&q=80",

  // Prawdziwa ocena z Google, np. { value: "4,9", count: 120, source: "Google" }. null = ukryte.
  rating: null,

  // Jeśli salon ma Booksy: wklej link, a „Zapisz się” poprowadzi tam zamiast formularza.
  booksyUrl: "",
  // "/api/lead" na Cloudflare Pages = zgłoszenia trafiają do Telegrama. Puste = SMS / WhatsApp.
  leadEndpoint: "",

  // ceny PRZYKŁADOWE
  menu: {
    "Paznokcie": [
      { name: "Manicure hybrydowy", time: 75, price: 110, tag: "Hit" },
      { name: "Przedłużanie żelem", time: 120, price: 170 },
      { name: "Uzupełnienie żelu", time: 90, price: 140 },
      { name: "Pedicure hybrydowy", time: 75, price: 130 },
      { name: "Zdobienia (za paznokieć)", time: 5, price: 5 },
    ],
    "Brwi": [
      { name: "Henna i regulacja brwi", time: 40, price: 60 },
      { name: "Laminacja brwi", time: 60, price: 120, tag: "Nowość" },
    ],
    "Rzęsy": [
      { name: "Przedłużanie rzęs 1:1", time: 120, price: 160 },
      { name: "Objętość 2–3D", time: 150, price: 190 },
      { name: "Laminacja rzęs", time: 60, price: 130 },
    ],
  },

  voucher: {
    badge: "Prezent na święta i Nowy Rok",
    amounts: [100, 150, 200, 300],
    validMonths: 3,
    howText: "Bon odbierzesz w salonie albo dostaniesz go jako PDF na telefon. Płatność przy odbiorze, BLIK-iem lub przelewem.",
  },

  about: {
    name: "Ola",
    role: "Stylistka paznokci i brwi",
    text: "Od 6 lat robię paznokcie i brwi. Najbardziej lubię naturalne stylizacje, które wyglądają dobrze także po trzech tygodniach.",
    certs: ["Stylizacja paznokci żelem", "Laminacja brwi i rzęs", "Sterylizacja narzędzi w autoklawie"],
    image: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=800&q=80",
  },

  reviews: [
    { text: "Hybryda trzyma się trzy tygodnie bez odprysków. Ola doradziła kolor, o którym bym nie pomyślała.", author: "Przykładowa opinia" },
    { text: "Kupiłam mamie bon na święta. Zamówienie zajęło minutę, a odbiór był tego samego dnia.", author: "Przykładowa opinia" },
    { text: "Laminacja brwi zrobiona dokładnie, w miłej atmosferze. Wracam co miesiąc.", author: "Przykładowa opinia" },
  ],

  gallery: [
    "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1552693673-1bf958298935?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80",
  ],

  // 0 = niedziela. null = zamknięte.
  hours: { 0: null, 1: ["09:00", "18:00"], 2: ["09:00", "18:00"], 3: ["10:00", "19:00"], 4: ["09:00", "18:00"], 5: ["09:00", "17:00"], 6: ["09:00", "14:00"] },

  contacts: {
    address: "ul. Przykładowa 1",
    city: "22-400 Zamość",
    phone: "",        // np. "500 600 700"
    phoneRaw: "",     // np. "+48500600700"
    whatsapp: "",     // np. "48500600700" (bez +)
    instagram: "",    // np. "twoje.studio"
    mapsQuery: "Rynek Wielki, Zamość",
  },
};
