/*
 * ===== ДАННЫЕ КЛИЕНТА (ресторан-шаблон) =====
 * Новый ресторан / кафе / пиццерия = меняешь только этот файл.
 * Реальные данные взяты из Google Maps (адрес, часы, телефон, рейтинг, отзывы).
 * Меню, цены и фото — ПРИМЕРНЫЕ, ресторан заменит своими.
 */
const SITE = {
  demo: true,
  demoText: "Wersja demonstracyjna strony dla restauracji Brama Spotkań. Menu, ceny i zdjęcia są przykładowe.",
  demoAuthor: "",
  ownerPitch: [
    "Menu z cenami widać w Google, zanim gość wyjdzie z domu",
    "Rezerwacja stolika na balkonie albo w ogródku bez dzwonienia",
    "Turyści na Starym Mieście od razu wiedzą, gdzie zjeść pizzę",
    "Jeden link do Facebooka, wizytówki Google i ulotek",
    "Zmiany w menu robię za Państwa, bez logowania i paneli",
  ],
  schemaType: "Restaurant",

  name: "Brama Spotkań",
  logoAccent: "Spotkań", // część nazwy w kolorze akcentu
  eyebrow: "Restauracja · Park Miejski w Zamościu",
  tagline: "Pizza, która pachnie drewnem",
  taglineAccent: "drewnem", // słowa wyróżnione w tytule (kursywa, kolor)
  heroText: "Zabytkowe wnętrza przy Parku Miejskim, balkon z widokiem na zieleń i duży ogródek. Wpadnij na pizzę, obiad albo wieczór ze znajomymi.",
  heroImage: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1800&q=80",

  rating: { value: "4,5", count: 703, source: "Google" },

  heroPizza: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=1100&h=1100&q=80",
  badgeText: "PIEC OPALANY DREWNEM • 450°C • ",
  handNote: "prosto z pieca!",
  marquee: ["San Marzano", "Fior di latte", "Basilico", "Oliwa extra vergine", "Ciasto 48 h", "Piec 450°C", "Prosciutto crudo", "Parmigiano"],

  colors: {
    accent: "#c63d2f",      // pomidor
    accentDark: "#a32f23",
    onAccent: "#fffaf2",
    olive: "#3f5232",       // oliwka (sekcja rezerwacji, akcenty)
    crust: "#d79b4f",       // złota skórka
    bg: "#f4ecdf",          // papier
    surface: "#fbf6ee",
    ink: "#22261c",
    muted: "#6f6a5d",
  },

  // Co wyróżnia lokal — wzięte z opinii gości (prawdziwe)
  highlights: [
    { icon: "🔥", title: "Piec opalany drewnem", text: "Ciasto wypiekane w wysokiej temperaturze, z charakterystycznymi przypieczonymi brzegami." },
    { icon: "🌳", title: "Balkon z widokiem na park", text: "Najlepsze miejsce w lokalu. Wieczorem warto zarezerwować wcześniej." },
    { icon: "🏛️", title: "Zabytkowe wnętrza i ogródek", text: "Sala na parterze, piętro, balkon i duży ogródek wśród zieleni." },
  ],

  // Menu — PRZYKŁADOWE (do uzupełnienia przez restaurację)
  currency: "zł",
  menu: [
    {
      category: "Pizza",
      items: [
        { name: "Margherita", desc: "San Marzano, fior di latte, bazylia, oliwa", price: 34 },
        { name: "Diavola", desc: "Pikantne salami, fior di latte, chili", price: 42 },
        { name: "Salmone", desc: "Łosoś, mascarpone, rukola, cytryna", price: 49, tag: "Polecana" },
        { name: "Quattro formaggi", desc: "Gorgonzola, parmezan, mozzarella, scamorza", price: 44 },
        { name: "Capricciosa", desc: "Szynka cotto, pieczarki, karczochy, oliwki", price: 43 },
        { name: "Prosciutto e rucola", desc: "Prosciutto crudo, rukola, parmezan", price: 47 },
      ],
    },
    {
      category: "Dania",
      items: [
        { name: "Żeberka z pieca", desc: "Pieczone powoli, z ziemniakami i surówką", price: 59, tag: "Hit gości" },
        { name: "Zupa neapolitańska", desc: "Pomidorowa z pieczonym chlebem", price: 22 },
        { name: "Makaron carbonara", desc: "Guanciale, żółtko, pecorino", price: 39 },
        { name: "Sałatka z kozim serem", desc: "Mix sałat, figi, orzechy, miód", price: 36 },
      ],
    },
    {
      category: "Desery",
      items: [
        { name: "Tiramisu", desc: "Klasyczne, z mascarpone i espresso", price: 24 },
        { name: "Panna cotta", desc: "Z sosem z leśnych owoców", price: 22 },
      ],
    },
    {
      category: "Napoje",
      items: [
        { name: "Lemoniada domowa", desc: "Cytrynowa / malinowa, 0,5 l", price: 16 },
        { name: "Aperol Spritz", desc: "Aperol, prosecco, soda", price: 29 },
        { name: "Wino domowe", desc: "Czerwone / białe, kieliszek", price: 18 },
        { name: "Piwo lane", desc: "0,5 l", price: 15 },
      ],
    },
  ],

  // Krótkie fragmenty prawdziwych opinii z Google Maps
  reviews: [
    { text: "Pizza po prostu rewelacyjna, ciasto idealnie wypieczone w piecu opalanym drewnem.", author: "Opinia z Google" },
    { text: "Najbardziej podobał mi się piękny widok z balkonu na park.", author: "Opinia z Google" },
    { text: "Żeberka przepyszne, najprawdopodobniej najlepsze, jakie jadłem.", author: "Opinia z Google" },
  ],

  gallery: [
    "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80",
  ],

  // 0 = niedziela ... 6 = sobota; null = zamknięte; zamknięcie po północy np. "01:00"
  hours: {
    0: ["12:00", "22:00"],
    1: null,
    2: ["15:00", "22:00"],
    3: ["15:00", "22:00"],
    4: ["15:00", "23:00"],
    5: ["15:00", "01:00"],
    6: ["12:00", "02:00"],
  },

  reservation: {
    places: ["Bez znaczenia", "Balkon z widokiem na park", "Ogródek", "Sala na parterze", "Piętro"],
    maxGuests: 12,
    lastBeforeClose: 90, // ostatnia rezerwacja X minut przed zamknięciem
  },

  contacts: {
    address: "Królowej Jadwigi 2",
    place: "Park Miejski",
    city: "22-400 Zamość",
    phone: "668 304 852",
    phoneRaw: "+48668304852",
    mapsQuery: "Brama Spotkań Restauracja, Królowej Jadwigi 2, Zamość",
  },
};
