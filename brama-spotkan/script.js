/* Restaurant template: renders the page from SITE (site.config.js). */
(function () {
  const S = SITE;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DAYS = ["Niedziela", "Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"];
  const DAYS_SHORT = ["Nd", "Pn", "Wt", "Śr", "Cz", "Pt", "Sb"];
  const tel = "tel:" + S.contacts.phoneRaw;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const toTime = (m) => pad(Math.floor(m / 60) % 24) + ":" + pad(m % 60);
  const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
  // zamknięcie po północy: "01:00" przy otwarciu "15:00" => 25:00
  const span = (h) => { const o = toMin(h[0]); let c = toMin(h[1]); if (c <= o) c += 1440; return [o, c]; };

  // ---------- kolory ----------
  const root = document.documentElement.style;
  if (S.colors.onAccent) root.setProperty("--on-accent", S.colors.onAccent);
  for (const [k, v] of Object.entries({ accent: S.colors.accent, "accent-dark": S.colors.accentDark, bg: S.colors.bg, surface: S.colors.surface, ink: S.colors.ink, muted: S.colors.muted, olive: S.colors.olive, crust: S.colors.crust })) if (v) root.setProperty("--" + k, v);

  // ---------- SEO ----------
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const allPrices = S.menu.flatMap((c) => c.items.map((i) => i.price));
  const ld = {
    "@context": "https://schema.org", "@type": S.schemaType || "Restaurant", name: S.name,
    telephone: S.contacts.phoneRaw, servesCuisine: "Pizza", image: S.heroImage,
    address: { "@type": "PostalAddress", streetAddress: S.contacts.address, addressLocality: S.contacts.city.replace(/^\d{2}-\d{3}\s*/, ""), postalCode: (S.contacts.city.match(/\d{2}-\d{3}/) || [""])[0], addressCountry: "PL" },
    priceRange: Math.min(...allPrices) + "–" + Math.max(...allPrices) + " zł",
    aggregateRating: { "@type": "AggregateRating", ratingValue: S.rating.value.replace(",", "."), reviewCount: S.rating.count },
    openingHoursSpecification: Object.entries(S.hours).filter(([, h]) => h).map(([d, h]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: dayNames[d], opens: h[0], closes: h[1] })),
  };
  const ldTag = document.createElement("script");
  ldTag.type = "application/ld+json"; ldTag.textContent = JSON.stringify(ld);
  document.head.appendChild(ldTag);

  // ---------- demo ----------
  if (S.demo) {
    const bar = $("demoBar");
    bar.hidden = false;
    bar.textContent = S.demoText + (S.demoAuthor ? " Autor: " + S.demoAuthor : "");
    if (S.ownerPitch && S.ownerPitch.length) {
      const card = document.createElement("aside");
      card.className = "owner-card";
      card.innerHTML = `
        <button class="owner-x" aria-label="Zamknij">✕</button>
        <button type="button" class="owner-head" aria-expanded="false">
          <span class="eyebrow">Dla właściciela</span>
          <span class="owner-title">Co daje ta strona <span class="chev">▾</span></span>
        </button>
        <div class="owner-body">
          <ul>${S.ownerPitch.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
          <a href="#rezerwacja" class="btn btn-small">Sprawdź rezerwację</a>
        </div>`;
      document.body.appendChild(card);
      const head = card.querySelector(".owner-head");
      head.onclick = () => { const o = card.classList.toggle("open"); head.setAttribute("aria-expanded", o); };
      const showCard = () => {
        if (window.scrollY > $("hero").offsetHeight * 0.9) { card.classList.add("show"); window.removeEventListener("scroll", showCard); }
      };
      window.addEventListener("scroll", showCard, { passive: true });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(([en]) => card.classList.toggle("away", en.isIntersecting), { threshold: 0.05 }).observe($("rezerwacja"));
      }
      card.querySelector(".owner-x").onclick = () => card.remove();
      card.querySelector("a").addEventListener("click", () => card.remove());
    }
  }

  // ---------- hero ----------
  const acc = S.logoAccent || "";
  $("logo").innerHTML = acc && S.name.includes(acc)
    ? esc(S.name.replace(acc, "")) + "<span>" + esc(acc) + "</span>" : esc(S.name);
  $("heroPizza").src = S.heroPizza || S.heroImage;
  $("badgeText").textContent = S.badgeText || "";
  $("badgeText").setAttribute("textLength", "458"); // dokładnie na obwód koła (2π·74 ≈ 465)
  $("badgeText").setAttribute("lengthAdjust", "spacing");
  $("handNote").textContent = S.handNote || "";
  $("marquee").innerHTML = [...(S.marquee || []), ...(S.marquee || [])].map((m) => `<span>${esc(m)}</span>`).join("");
  $("heroEyebrow").textContent = S.eyebrow || S.name;
  // tytuł: każde słowo osobno, żeby pojawiały się po kolei
  const accentWords = (S.taglineAccent || "").split(" ").filter(Boolean);
  $("heroTitle").innerHTML = S.tagline.split(" ").map((w, i) =>
    `<span class="w" style="animation-delay:${0.15 + i * 0.09}s">${accentWords.includes(w) ? "<em>" + esc(w) + "</em>" : esc(w)}</span>`).join(" ");
  // iskry z pieca
  if (!reduceMotion) {
    $("embers").innerHTML = Array.from({ length: 22 }, () => {
      const x = Math.random() * 100, d = 6 + Math.random() * 7, delay = -Math.random() * 12, s = 3 + Math.random() * 4, drift = (Math.random() * 80 - 40).toFixed(0);
      return `<i style="left:${x}%;width:${s}px;height:${s}px;animation-duration:${d}s;animation-delay:${delay}s;--drift:${drift}px"></i>`;
    }).join("");
  }
  $("heroText").textContent = S.heroText;
  for (const id of ["contactCall", "bookedCall"]) { $(id).href = tel; $(id).textContent = "Zadzwoń: " + S.contacts.phone; }
  $("mbCall").href = tel;
  $("rating").innerHTML = '<span class="stars">★★★★★</span><strong>' + esc(S.rating.value) +
    '</strong> · <span id="ratingCount">' + S.rating.count + "</span> opinii w " + esc(S.rating.source);

  // otwarte teraz? (uwzględnia godziny po północy z poprzedniego dnia)
  (function status() {
    const d = new Date().getDay(), n = nowMin(), el = $("status");
    const today = S.hours[d], yest = S.hours[(d + 6) % 7];
    let openUntil = null;
    if (today) { const [o, c] = span(today); if (n >= o && n < c) openUntil = today[1]; }
    if (!openUntil && yest) { const [, c] = span(yest); if (c > 1440 && n < c - 1440) openUntil = yest[1]; }
    if (openUntil) { el.innerHTML = `<span class="dot open"></span>Teraz otwarte · do ${openUntil}`; return; }
    for (let i = 0; i < 8; i++) {
      const dd = (d + i) % 7, hh = S.hours[dd];
      if (hh && (i > 0 || n < toMin(hh[0]))) {
        const when = i === 0 ? "dziś" : i === 1 ? "jutro" : DAYS[dd].toLowerCase();
        el.innerHTML = `<span class="dot"></span>Teraz zamknięte · otwieramy ${when} o ${hh[0]}`;
        break;
      }
    }
  })();

  // ---------- wyróżniki ----------
  $("highlights").innerHTML = (S.highlights || []).map((h) => `
    <div class="highlight reveal">
      <span class="hl-icon" aria-hidden="true">${h.icon}</span>
      <h3>${esc(h.title)}</h3>
      <p>${esc(h.text)}</p>
    </div>`).join("");

  // ---------- menu z zakładkami ----------
  let cat = 0;
  function renderMenu() {
    $("menuTabs").innerHTML = S.menu.map((c, i) =>
      `<button type="button" class="tab ${i === cat ? "on" : ""}" role="tab" aria-selected="${i === cat}" data-i="${i}">${esc(c.category)}</button>`).join("");
    $("menuItems").innerHTML = S.menu[cat].items.map((s) => `
      <div class="dish fade-in">
        <div class="dish-line">
          <h3>${esc(s.name)}</h3><span class="dots"></span><span class="price">${s.price} ${esc(S.currency)}</span>
        </div>
        <p>${esc(s.desc)}${s.tag ? ` <span class="tag">${esc(s.tag)}</span>` : ""}</p>
      </div>`).join("");
  }
  $("menuTabs").addEventListener("click", (e) => { const b = e.target.closest(".tab"); if (b) { cat = +b.dataset.i; renderMenu(); } });
  renderMenu();
  if (S.demo) $("menuNote").textContent = "Menu i ceny przykładowe. Restauracja wpisze swoją aktualną kartę.";

  // ---------- galeria + podgląd ----------
  $("gallery").innerHTML = S.gallery.map((src, i) =>
    `<button class="g-item" data-i="${i}" aria-label="Powiększ zdjęcie ${i + 1}"><img src="${src}" alt="" loading="lazy"></button>`).join("");
  let lbIndex = 0;
  const lb = $("lightbox");
  const lbShow = (i) => { lbIndex = (i + S.gallery.length) % S.gallery.length; $("lbImg").src = S.gallery[lbIndex].replace(/w=\d+/, "w=1600"); $("lbCount").textContent = (lbIndex + 1) + " / " + S.gallery.length; };
  const lbOpen = (i) => { lbShow(i); lb.hidden = false; document.body.style.overflow = "hidden"; };
  const lbClose = () => { lb.hidden = true; document.body.style.overflow = ""; };
  $("gallery").addEventListener("click", (e) => { const b = e.target.closest(".g-item"); if (b) lbOpen(+b.dataset.i); });
  $("lbClose").onclick = lbClose;
  $("lbPrev").onclick = () => lbShow(lbIndex - 1);
  $("lbNext").onclick = () => lbShow(lbIndex + 1);
  lb.addEventListener("click", (e) => { if (e.target === lb) lbClose(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") lbClose();
    if (e.key === "ArrowLeft") lbShow(lbIndex - 1);
    if (e.key === "ArrowRight") lbShow(lbIndex + 1);
  });
  let touchX = null;
  lb.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => { if (touchX === null) return; const dx = e.changedTouches[0].clientX - touchX; if (Math.abs(dx) > 40) lbShow(lbIndex + (dx < 0 ? 1 : -1)); touchX = null; });

  // ---------- opinie ----------
  $("reviewsEyebrow").textContent = S.rating.value + " ★ · " + S.rating.count + " opinii";
  $("reviews").innerHTML = S.reviews.map((r) => `
    <figure class="review reveal">
      <div class="stars">★★★★★</div>
      <blockquote>„${esc(r.text)}”</blockquote>
      <figcaption>${esc(r.author)}</figcaption>
    </figure>`).join("");

  // ---------- kontakt ----------
  $("address").innerHTML = esc(S.contacts.address) + (S.contacts.place ? ", " + esc(S.contacts.place) : "") + "<small>" + esc(S.contacts.city) + "</small>";
  const today = new Date().getDay();
  $("hours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => {
    const h = S.hours[d];
    return `<tr class="${d === today ? "today" : ""}"><td>${DAYS[d]}</td><td>${h ? h[0] + "–" + h[1] : "zamknięte"}</td></tr>`;
  }).join("");
  $("map").src = "https://www.google.com/maps?q=" + encodeURIComponent(S.contacts.mapsQuery) + "&output=embed";
  $("footer").textContent = "© " + new Date().getFullYear() + " " + S.name + " · " + S.contacts.address + ", " + S.contacts.city;

  // ---------- rezerwacja stolika ----------
  const R = S.reservation;
  $("fGuests").innerHTML = Array.from({ length: R.maxGuests }, (_, i) => `<option ${i === 1 ? "selected" : ""}>${i + 1}</option>`).join("") + `<option value="${R.maxGuests}+">więcej</option>`;
  $("fPlace").innerHTML = R.places.map((p) => `<option>${esc(p)}</option>`).join("");
  const state = { date: null, time: null };

  function slotsFor(dateIso) {
    const d = new Date(dateIso + "T12:00");
    const h = S.hours[d.getDay()];
    if (!h) return [];
    let [from, to] = span(h);
    to -= R.lastBeforeClose;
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
    $("slotsInfo").textContent = list.length ? "· dostępne: " + list.length : "";
    $("slots").innerHTML = list.map((t) =>
      `<button type="button" class="pill slot ${t === state.time ? "on" : ""}" data-time="${t}" role="radio" aria-checked="${t === state.time}">${t}</button>`).join("");
  }
  $("days").addEventListener("click", (e) => { const b = e.target.closest(".day"); if (!b) return; state.date = b.dataset.date; state.time = null; renderDays(); });
  $("slots").addEventListener("click", (e) => { const b = e.target.closest(".slot"); if (!b) return; state.time = b.dataset.time; renderSlots(); $("formError").textContent = ""; });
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
    const guests = $("fGuests").value, place = $("fPlace").value;
    const placeTxt = place && place !== R.places[0] ? ", miejsce: " + place.toLowerCase() : "";
    const msg = `Dzień dobry, chciałbym zarezerwować stolik dla ${guests} os., ${dateTxt}, godz. ${state.time}${placeTxt}. ${name}, tel. ${phone}`;
    $("bookedSummary").textContent = `${guests} os. · ${dateTxt}, ${state.time}${placeTxt} · ${name}`;
    $("smsBtn").href = "sms:" + S.contacts.phoneRaw + "?body=" + encodeURIComponent(msg);
    if (S.demo) $("bookedNote").textContent = "W wersji docelowej rezerwacje mogą trafiać do kalendarza restauracji, z przypomnieniem SMS dla gościa.";
    $("booking").hidden = true;
    $("booked").hidden = false;
    $("booked").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  });

  // ---------- animacje ----------
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  document.querySelectorAll(".section h2, .section .eyebrow, .lead, .booking, .contact > *, .tabs").forEach((el) => el.classList.add("reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const sib = [...en.target.parentElement.children].filter((c) => c.classList.contains("reveal"));
        en.target.style.transitionDelay = Math.min(sib.indexOf(en.target), 5) * 70 + "ms";
        en.target.classList.add("in");
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    const rc = $("ratingCount"), target = S.rating.count, t0 = performance.now();
    const tick = (t) => { const p = Math.min((t - t0) / 1400, 1); rc.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
})();
