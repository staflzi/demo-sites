/* Cat cafe template: renders the page from SITE (site.config.js). */
(function () {
  const S = SITE;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DAYS = ["Niedziela", "Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"];
  const DAYS_SHORT = ["Nd", "Pn", "Wt", "Śr", "Cz", "Pt", "Sb"];
  const tel = "tel:" + S.contacts.phoneRaw;
  const img = (id, w, h) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? "&h=" + h : ""}&q=80`;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const toTime = (m) => pad(Math.floor(m / 60)) + ":" + pad(m % 60);
  const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };

  // ---------- kolory ----------
  const root = document.documentElement.style;
  for (const [k, v] of Object.entries(S.colors)) root.setProperty("--" + k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase()), v);

  // ---------- SEO ----------
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const prices = S.menu.flatMap((c) => c.items.map((i) => i.price));
  const ld = {
    "@context": "https://schema.org", "@type": S.schemaType, name: "Kawiarnia " + S.name, telephone: S.contacts.phoneRaw, email: S.contacts.email, image: img(S.heroImage, 1200),
    address: { "@type": "PostalAddress", streetAddress: S.contacts.address, addressLocality: "Zamość", postalCode: "22-400", addressCountry: "PL" },
    priceRange: Math.min(...prices) + "–" + Math.max(...prices) + " zł",
    aggregateRating: { "@type": "AggregateRating", ratingValue: S.rating.value.replace(",", "."), reviewCount: S.rating.count },
    openingHoursSpecification: Object.entries(S.hours).filter(([, h]) => h).map(([d, h]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: dayNames[d], opens: h[0], closes: h[1] })),
  };
  const ldTag = document.createElement("script");
  ldTag.type = "application/ld+json"; ldTag.textContent = JSON.stringify(ld);
  document.head.appendChild(ldTag);

  // ---------- demo + karta dla właścicieli ----------
  if (S.demo) {
    const bar = $("demoBar");
    bar.hidden = false;
    bar.textContent = S.demoText + (S.demoAuthor ? " Autor: " + S.demoAuthor : "");
    const card = document.createElement("aside");
    card.className = "owner-card";
    card.innerHTML = `
      <button class="owner-x" aria-label="Zamknij">✕</button>
      <button type="button" class="owner-head" aria-expanded="false">
        <span class="eyebrow">Dla właścicieli</span>
        <span class="owner-title">Co daje ta strona <span class="chev">▾</span></span>
      </button>
      <div class="owner-body">
        <ul>${S.ownerPitch.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        <a href="#rezerwacja" class="btn btn-small">Sprawdź rezerwację</a>
      </div>`;
    document.body.appendChild(card);
    const head = card.querySelector(".owner-head");
    head.onclick = () => { const o = card.classList.toggle("open"); head.setAttribute("aria-expanded", o); };
    const showCard = () => { if (window.scrollY > $("hero").offsetHeight * 0.9) { card.classList.add("show"); window.removeEventListener("scroll", showCard); } };
    window.addEventListener("scroll", showCard, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => card.classList.toggle("away", en.isIntersecting), { threshold: 0.05 }).observe($("rezerwacja"));
    card.querySelector(".owner-x").onclick = () => card.remove();
    card.querySelector("a").addEventListener("click", () => card.remove());
  }

  // ---------- hero ----------
  $("heroEyebrow").textContent = S.eyebrow;
  $("heroTitle").innerHTML = S.titleWords.map((w, i) =>
    `<span class="w" style="animation-delay:${0.15 + i * 0.12}s">${w === S.titleAccent ? "<em>" + esc(w) + "</em>" : esc(w)}</span>`).join(" ");
  $("heroText").textContent = S.heroText;
  $("heroImg").src = img(S.heroImage, 1000, 800);
  for (const id of ["contactCall", "bookedCall"]) { $(id).href = tel; $(id).textContent = "Zadzwoń: " + S.contacts.phone; }
  $("mbCall").href = tel;
  $("rating").innerHTML = `<span class="stars">★★★★★</span><strong>${esc(S.rating.value)}</strong> · ${S.rating.count} opinii w ${esc(S.rating.source)}`;

  (function status() {
    const d = new Date().getDay(), n = nowMin(), h = S.hours[d], el = $("status");
    if (h && n >= toMin(h[0]) && n < toMin(h[1])) { el.innerHTML = `<span class="dot open"></span>Teraz otwarte · koty czekają do ${h[1]}`; return; }
    for (let i = 0; i < 8; i++) {
      const dd = (d + i) % 7, hh = S.hours[dd];
      if (hh && (i > 0 || n < toMin(hh[0]))) {
        el.innerHTML = `<span class="dot"></span>Koty śpią · otwieramy ${i === 0 ? "dziś" : i === 1 ? "jutro" : DAYS[dd].toLowerCase()} o ${hh[0]}`;
        break;
      }
    }
  })();

  // kot: oczy za kursorem + mruganie
  const peek = $("peek"), eyes = [$("eyeL"), $("eyeR")];
  if (!reduceMotion) {
    window.addEventListener("pointermove", (e) => {
      const r = peek.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height * 0.68;
      const a = Math.atan2(e.clientY - cy, e.clientX - cx);
      const dist = Math.min(Math.hypot(e.clientX - cx, e.clientY - cy) / 60, 1);
      eyes.forEach((g) => g.querySelector(".pupil").setAttribute("transform", `translate(${(Math.cos(a) * 5 * dist).toFixed(1)} ${(Math.sin(a) * 4 * dist).toFixed(1)})`));
    }, { passive: true });
    const blink = () => {
      peek.classList.add("blink");
      setTimeout(() => peek.classList.remove("blink"), 160);
      setTimeout(blink, 2500 + Math.random() * 3500);
    };
    setTimeout(blink, 2200);
  }
  // klik w kota: mruczy
  peek.addEventListener("click", () => {
    const b = $("bubble");
    b.classList.remove("on"); void b.offsetWidth; b.classList.add("on");
  });

  // spadające liście
  if (!reduceMotion) {
    $("leaves").innerHTML = Array.from({ length: 14 }, () => {
      const x = Math.random() * 100, d = 12 + Math.random() * 10, delay = -Math.random() * 20, s = 12 + Math.random() * 12, r = Math.random() * 360, sw = (Math.random() * 120 - 60).toFixed(0);
      return `<i style="left:${x}%;width:${s}px;height:${s * 0.55}px;animation-duration:${d}s;animation-delay:${delay}s;--r:${r}deg;--sway:${sw}px"></i>`;
    }).join("");
  }

  $("ribbon").innerHTML = [...S.ribbon, ...S.ribbon].map((r) => `<span>${esc(r)}</span>`).join("");

  // ---------- koty (rysowane SVG) ----------
  const catSvg = (c) => `
    <svg viewBox="0 0 120 120" class="cat-svg" aria-hidden="true">
      <path d="M22 50 L30 8 L54 34 Z" fill="${c.fur}"/><path d="M98 50 L90 8 L66 34 Z" fill="${c.fur}"/>
      <path d="M29 40 L33 18 L46 33 Z" fill="#f3b6a5"/><path d="M91 40 L87 18 L74 33 Z" fill="#f3b6a5"/>
      <ellipse cx="60" cy="68" rx="46" ry="40" fill="${c.fur}"/>
      ${c.patch ? `<path d="M60 30 C 84 30, 102 48, 104 66 C 86 64, 72 52, 60 30Z" fill="${c.patch}"/>` : ""}
      ${c.muzzle ? `<path d="M60 52 C 48 70, 36 84, 40 96 C 50 106, 70 106, 80 96 C 84 84, 72 70, 60 52Z" fill="${c.muzzle}"/>` : ""}
      <ellipse cx="42" cy="64" rx="9" ry="11" fill="${c.eyes}"/><ellipse cx="78" cy="64" rx="9" ry="11" fill="${c.eyes}"/>
      <ellipse cx="42" cy="65" rx="3.5" ry="8" fill="#1d1715"/><ellipse cx="78" cy="65" rx="3.5" ry="8" fill="#1d1715"/>
      <path d="M55 80 L65 80 L60 86 Z" fill="#e8907b"/>
      <path d="M60 86 Q 54 92 49 89 M60 86 Q 66 92 71 89" stroke="${c.fur === "#2b2522" && !c.muzzle ? "#8a7d76" : "#5b4a42"}" stroke-width="2" fill="none" stroke-linecap="round"/>
    </svg>`;
  $("cats").innerHTML = S.cats.map((c, i) => `
    <article class="cat reveal" style="--fur:${c.fur}">
      <div class="cat-pic">${catSvg(c)}</div>
      <h3>${esc(c.name)} ${c.real ? '<span class="real">prawdziwa</span>' : ""}</h3>
      <p>${esc(c.likes)}</p>
    </article>`).join("");
  if (S.demo) $("catsNote").textContent = "Imiona i opisy kotów przykładowe (oprócz Czarnej). W wersji docelowej będą prawdziwe zdjęcia i historie.";

  // ---------- zasady ----------
  $("rules").innerHTML = S.rules.map((r, i) => `
    <div class="rule reveal"><span class="rule-ico">${r.icon}</span><div><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p></div></div>`).join("");

  // ---------- menu ----------
  let cat = 0;
  function renderMenu() {
    $("menuTabs").innerHTML = S.menu.map((c, i) =>
      `<button type="button" class="tab ${i === cat ? "on" : ""}" role="tab" aria-selected="${i === cat}" data-i="${i}">${esc(c.category)}</button>`).join("");
    $("menuItems").innerHTML = S.menu[cat].items.map((s, k) => `
      <div class="dish" style="animation-delay:${k * 0.05}s">
        <div class="dish-line"><h3>${esc(s.name)}${s.tag ? ` <span class="tag">${esc(s.tag)}</span>` : ""}</h3><span class="dots"></span><span class="price">${s.price} ${esc(S.currency)}</span></div>
        <p>${esc(s.desc)}</p>
      </div>`).join("");
  }
  $("menuTabs").addEventListener("click", (e) => { const b = e.target.closest(".tab"); if (b) { cat = +b.dataset.i; renderMenu(); } });
  renderMenu();
  if (S.demo) $("menuNote").textContent = "Menu i ceny przykładowe. Kawiarnia wpisze swoją kartę.";

  $("gallery").innerHTML = S.gallery.map((id, i) => `<div class="g-item g${i}"><img src="${img(id, 700, 700)}" alt="" loading="lazy"></div>`).join("");

  // ---------- opinie ----------
  $("reviewsEyebrow").textContent = S.rating.value + " ★ · " + S.rating.count + " opinii w Google";
  $("reviews").innerHTML = S.reviews.map((r) => `
    <figure class="review reveal"><div class="stars">★★★★★</div><blockquote>${esc(r.text)}</blockquote><figcaption>${esc(r.author)}</figcaption></figure>`).join("");

  // ---------- kontakt ----------
  $("address").innerHTML = esc(S.contacts.address) + `<small>${esc(S.contacts.cityLine)} · <a href="mailto:${esc(S.contacts.email)}">${esc(S.contacts.email)}</a></small>`;
  const today = new Date().getDay();
  $("hours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => {
    const h = S.hours[d];
    return `<tr class="${d === today ? "today" : ""}"><td>${DAYS[d]}</td><td>${h ? h[0] + "–" + h[1] : "zamknięte"}</td></tr>`;
  }).join("");
  $("map").src = "https://www.google.com/maps?q=" + encodeURIComponent(S.contacts.mapsQuery) + "&output=embed";
  $("footer").innerHTML = "© " + new Date().getFullYear() + " Kawiarnia " + esc(S.name) + " · " + esc(S.contacts.address) + ", " + esc(S.contacts.cityLine) + " · 🐾";

  // ---------- rezerwacja ----------
  const R = S.reservation;
  let guests = 2;
  const renderGuests = () => {
    $("guests").innerHTML = Array.from({ length: R.maxGuests }, (_, i) => i + 1).map((g) =>
      `<button type="button" class="pill g ${g === guests ? "on" : ""}" data-g="${g}">${g}</button>`).join("");
  };
  $("guests").addEventListener("click", (e) => { const b = e.target.closest(".g"); if (b) { guests = +b.dataset.g; renderGuests(); } });
  renderGuests();
  const state = { date: null, time: null };
  function slotsFor(dateIso) {
    const d = new Date(dateIso + "T12:00"), h = S.hours[d.getDay()];
    if (!h) return [];
    let from = toMin(h[0]);
    const to = toMin(h[1]) - R.lastBeforeClose;
    if (dateIso === iso(new Date())) from = Math.max(from, Math.ceil((nowMin() + 30) / 30) * 30);
    const out = [];
    for (let m = from; m <= to; m += 30) out.push(toTime(m));
    return out;
  }
  function renderDays() {
    const list = [];
    const d = new Date();
    for (let i = 0; i < 21 && list.length < 7; i++, d.setDate(d.getDate() + 1)) {
      const key = iso(d);
      if (slotsFor(key).length) list.push({ key, i, dow: d.getDay(), label: d.getDate() + "." + pad(d.getMonth() + 1) });
    }
    if (!list.find((x) => x.key === state.date)) state.date = list[0] && list[0].key;
    $("days").innerHTML = list.map((x) => `
      <button type="button" class="pill day ${x.key === state.date ? "on" : ""}" data-date="${x.key}" role="radio" aria-checked="${x.key === state.date}">
        <span>${x.i === 0 ? "Dziś" : x.i === 1 ? "Jutro" : DAYS_SHORT[x.dow]}</span><strong>${x.label}</strong>
      </button>`).join("");
    renderSlots();
  }
  function renderSlots() {
    const list = state.date ? slotsFor(state.date) : [];
    if (!list.includes(state.time)) state.time = null;
    $("slotsInfo").textContent = list.length ? "· wolne: " + list.length : "";
    $("slots").innerHTML = list.map((t) => `<button type="button" class="pill slot ${t === state.time ? "on" : ""}" data-time="${t}" role="radio" aria-checked="${t === state.time}">${t}</button>`).join("");
  }
  $("days").addEventListener("click", (e) => { const b = e.target.closest(".day"); if (b) { state.date = b.dataset.date; state.time = null; renderDays(); } });
  $("slots").addEventListener("click", (e) => { const b = e.target.closest(".slot"); if (b) { state.time = b.dataset.time; renderSlots(); $("formError").textContent = ""; } });
  renderDays();

  $("booking").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("fName").value.trim(), phone = $("fPhone").value.trim(), err = $("formError");
    if (!state.date || !state.time) return (err.textContent = "Wybierz dzień i godzinę.");
    if (!name) return (err.textContent = "Podaj imię.");
    if (phone.replace(/\D/g, "").length < 9) return (err.textContent = "Podaj poprawny numer telefonu.");
    err.textContent = "";
    const d = new Date(state.date + "T12:00");
    const dateTxt = DAYS[d.getDay()].toLowerCase() + ", " + d.toLocaleDateString("pl-PL", { day: "numeric", month: "long" });
    const first = $("fFirst").checked ? " To nasza pierwsza wizyta 🙂" : "";
    const msg = `Dzień dobry, chciałbym zarezerwować stolik dla ${guests} os., ${dateTxt}, godz. ${state.time}.${first} ${name}, tel. ${phone}`;
    $("bookedSummary").textContent = `${guests} os. · ${dateTxt}, ${state.time} · ${name}`;
    $("smsBtn").href = "sms:" + S.contacts.phoneRaw + "?body=" + encodeURIComponent(msg);
    if (S.demo) $("bookedNote").textContent = "W wersji docelowej rezerwacje mogą trafiać na e-mail kawiarni albo do kalendarza.";
    $("booking").hidden = true;
    $("booked").hidden = false;
    $("booked").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  });

  // ---------- animacje przy przewijaniu ----------
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  document.querySelectorAll(".section h2, .section .eyebrow, .lead, .booking, .contact > *, .tabs").forEach((el) => el.classList.add("reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
    document.querySelector(".paws").classList.add("walk");
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const sib = [...en.target.parentElement.children].filter((x) => x.classList.contains("reveal"));
        en.target.style.transitionDelay = Math.min(sib.indexOf(en.target), 6) * 80 + "ms";
        en.target.classList.add("in");
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    // ślady łapek przechodzą przez sekcję zasad
    new IntersectionObserver(([en], o) => { if (en.isIntersecting) { document.querySelector(".paws").classList.add("walk"); o.disconnect(); } }, { threshold: 0.3 }).observe($("zasady"));
  }
})();
