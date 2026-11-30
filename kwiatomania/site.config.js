/*
 * ===== ДАННЫЕ КЛИЕНТА: Kwiaciarnia Kwiatomania =====
 * Реальные данные: Google Maps (адрес в Galeria Twierdza, часы, телефон, рейтинг 4,9 / 93),
 * Facebook (описание: jakość, kompozycje, dostawa w Zamościu i okolicach; e-mail; Instagram;
 * пост 29.11: «Każdy bukiet to inna historia, dlatego nie tworzymy dwóch takich samych»).
 * Из отзывов: флористка Ola, заказы даже из США, «уникальное место».
 * Цены, бюджеты и фото — ПРИМЕРНЫЕ (Unsplash).
 */
const SITE = {
  demo: true,
  ownerPitch: [
    "Klient sam wybiera okazję, budżet, kolory i datę dostawy",
    "Zamówienie przychodzi gotowe: adres, bilecik, telefon",
    "Wygodne dla osób z daleka, które zamawiają dla bliskich w Zamościu",
    "Wasze bukiety i godziny od razu w Google",
    "Zdjęcia i ceny zmieniam za Panią, bez logowania",
  ],

  name: "Kwiaciarnia Kwiatomania",
  motto: "Każdy bukiet to inna historia, dlatego nie tworzymy dwóch takich samych.",
  rating: { value: "4,9", count: 93, source: "Google" },
  heroImage: "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1200&q=80",

  occasions: ["Urodziny", "Rocznica", "Imieniny", "Na przeprosiny", "Podziękowanie", "Bez okazji"],
  styles: [
    { id: "bukiet", name: "Bukiet", note: "w papierze, jak z naszego Facebooka" },
    { id: "box", name: "Flower box", note: "kwiaty w pudełku" },
    { id: "kosz", name: "Kosz kwiatów", note: "na wielkie okazje" },
    { id: "prezent", name: "Bukiet z prezentem", note: "z winem albo kosmetykami" },
  ],
  palettes: [
    { id: "roz", name: "Różowy", colors: ["#ff5fa2", "#ff9cc6", "#d6247a", "#ffd1e4"] },
    { id: "fiolet", name: "Fiolet i hortensja", colors: ["#8e5cc7", "#b9a3e3", "#d6247a", "#f2e8ff"] },
    { id: "czerw", name: "Czerwone róże", colors: ["#c8102e", "#e23b4e", "#8f0b22", "#ff6b7d"] },
    { id: "jasny", name: "Biel i pastele", colors: ["#fffaf2", "#ffe3ec", "#f6e7c8", "#e8f1ea"] },
    { id: "mix", name: "Kolorowy mix", colors: ["#ff5fa2", "#ffc43d", "#8e5cc7", "#ff7a45"] },
  ],
  budget: { min: 80, max: 400, step: 10, start: 150 },
  delivery: { note: "Dostarczamy kwiaty w Zamościu i okolicach", fee: "koszt dowozu potwierdzimy przy zamówieniu" },

  gallery: [
    { src: "https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&w=900&q=80", label: "Bukiet sezonowy" },
    { src: "https://images.unsplash.com/photo-1591886960571-74d43a9d4166?auto=format&fit=crop&w=900&q=80", label: "Róże i piwonie" },
    { src: "https://images.unsplash.com/photo-1494972308805-463bc619d34e?auto=format&fit=crop&w=900&q=80", label: "Czerwone róże" },
    { src: "https://images.unsplash.com/photo-1572454591674-2739f30d8c40?auto=format&fit=crop&w=900&q=80", label: "Brzoskwiniowy" },
    { src: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=900&q=80", label: "Tulipany" },
  ],

  // fragmenty opinii z Google (parafrazy)
  reviews: [
    { text: "Wyjątkowe miejsce na mapie Zamościa, tworzone przez ludzi z niezwykłą pasją.", author: "z opinii w Google" },
    { text: "Niespodzianka zamówiona z USA dla bliskiej osoby w Zamościu. Po rozmowie z Olą było jasne, że wszystko jest w dobrych rękach.", author: "z opinii w Google" },
  ],

  hours: { 0: null, 1: ["09:00", "21:00"], 2: ["09:00", "21:00"], 3: ["09:00", "21:00"], 4: ["09:00", "21:00"], 5: ["09:00", "21:00"], 6: ["09:00", "21:00"] },

  contacts: {
    address: "ul. Przemysłowa 10",
    place: "Galeria Twierdza Zamość",
    city: "22-400 Zamość",
    phone: "794 588 383",
    phoneRaw: "+48794588383",
    email: "kwiaciarniakwiatomania@gmail.com",
    instagram: "kwiaciarnia_kwiatomania",
    facebook: "https://www.facebook.com/kwiaciarniaa.kwiatomania/",
    mapsQuery: "Kwiatomania, Galeria Twierdza, Przemysłowa 10, Zamość",
  },
};
