/* Florist template: renders the page from SITE (site.config.js). */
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
  const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };

  // ---------- kolory ----------
  const root = document.documentElement.style;
  const c = S.colors;
  for (const [k, v] of Object.entries({ accent: c.accent, "accent-dark": c.accentDark, "on-accent": c.onAccent, sage: c.sage, bg: c.bg, surface: c.surface, ink: c.ink, muted: c.muted })) if (v) root.setProperty("--" + k, v);

  // ---------- SEO ----------
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const prices = S.bouquets.map((b) => b.price);
  const ld = {
    "@context": "https://schema.org", "@type": S.schemaType || "Florist", name: S.name, telephone: S.contacts.phoneRaw, image: S.heroImage,
    address: { "@type": "PostalAddress", streetAddress: S.contacts.address, addressLocality: S.contacts.city.replace(/^\d{2}-\d{3}\s*/, ""), postalCode: (S.contacts.city.match(/\d{2}-\d{3}/) || [""])[0], addressCountry: "PL" },
    priceRange: Math.min(...prices) + "–" + Math.max(...prices) + " zł",
    aggregateRating: { "@type": "AggregateRating", ratingValue: S.rating.value.replace(",", "."), reviewCount: S.rating.count },
    openingHoursSpecification: Object.entries(S.hours).filter(([, h]) => h).map(([d, h]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: dayNames[d], opens: h[0], closes: h[1] })),
  };
  const ldTag = document.createElement("script");
  ldTag.type = "application/ld+json"; ldTag.textContent = JSON.stringify(ld);
  document.head.appendChild(ldTag);

  // ---------- demo + karta dla właściciela ----------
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
          <span class="eyebrow">Dla właścicielki</span>
          <span class="owner-title">Co daje ta strona <span class="chev">▾</span></span>
        </button>
        <div class="owner-body">
          <ul>${S.ownerPitch.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
          <a href="#zamow" class="btn btn-small">Sprawdź zamówienie</a>
        </div>`;
      document.body.appendChild(card);
      const head = card.querySelector(".owner-head");
      head.onclick = () => { const o = card.classList.toggle("open"); head.setAttribute("aria-expanded", o); };
      const showCard = () => { if (window.scrollY > $("hero").offsetHeight * 0.9) { card.classList.add("show"); window.removeEventListener("scroll", showCard); } };
      window.addEventListener("scroll", showCard, { passive: true });
      if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => card.classList.toggle("away", en.isIntersecting), { threshold: 0.05 }).observe($("zamow"));
      card.querySelector(".owner-x").onclick = () => card.remove();
      card.querySelector("a").addEventListener("click", () => card.remove());
    }
  }

  // ---------- hero ----------
  const acc = S.logoAccent || "";
  $("logo").innerHTML = acc && S.name.includes(acc) ? esc(S.name.replace(acc, "")) + "<em>" + esc(acc) + "</em>" : esc(S.name);
  $("heroEyebrow").textContent = S.eyebrow;
  const accW = (S.taglineAccent || "").split(" ");
  $("heroTitle").innerHTML = S.tagline.split(" ").map((w, i) =>
    `<span class="w" style="animation-delay:${0.15 + i * 0.1}s">${accW.includes(w) ? "<em>" + esc(w) + "</em>" : esc(w)}</span>`).join(" ");
  $("heroText").textContent = S.heroText;
  $("heroImg").src = S.heroImage;
  if (S.heroImage2) $("heroImg2").src = S.heroImage2; else document.querySelector(".mini").remove();
  $("chipRating").innerHTML = `<span class="stars">★</span> <b>${esc(S.rating.value)}</b> · <span id="ratingCount">${S.rating.count}</span> opinii`;
  for (const id of ["contactCall", "bookedCall"]) { $(id).href = tel; $(id).textContent = "Zadzwoń: " + S.contacts.phone; }
  $("funeralCall").href = tel;
  $("funeralCall").textContent = "Zadzwoń i porozmawiaj z florystką: " + S.contacts.phone;
  $("mbCall").href = tel;

  (function status() {
    const d = new Date().getDay(), n = nowMin(), h = S.hours[d], el = $("status");
    if (h && n >= toMin(h[0]) && n < toMin(h[1])) { el.innerHTML = `<span class="dot open"></span>Teraz otwarte · do ${h[1]}`; return; }
    for (let i = 0; i < 8; i++) {
      const dd = (d + i) % 7, hh = S.hours[dd];
      if (hh && (i > 0 || n < toMin(hh[0]))) {
        el.innerHTML = `<span class="dot"></span>Teraz zamknięte · otwieramy ${i === 0 ? "dziś" : i === 1 ? "jutro" : DAYS[dd].toLowerCase()} o ${hh[0]}`;
        break;
      }
    }
  })();

  // ---------- płatki ----------
  if (!reduceMotion) {
    $("petals").innerHTML = Array.from({ length: 16 }, () => {
      const x = Math.random() * 100, d = 11 + Math.random() * 10, delay = -Math.random() * 20, s = 10 + Math.random() * 12, r = Math.random() * 360, sw = (Math.random() * 120 - 60).toFixed(0);
      return `<i style="left:${x}%;width:${s}px;height:${s * 0.8}px;animation-duration:${d}s;animation-delay:${delay}s;--r:${r}deg;--sway:${sw}px"></i>`;
    }).join("");
  }

  // ---------- bukiety + okazje ----------
  let occ = 0;
  function renderBouquets() {
    $("occasions").innerHTML = S.occasions.map((o, i) =>
      `<button type="button" class="chip ${i === occ ? "on" : ""}" role="tab" aria-selected="${i === occ}" data-i="${i}">${esc(o)}</button>`).join("");
    const list = S.bouquets.map((b, i) => ({ ...b, i })).filter((b) => occ === 0 || b.tags.includes(S.occasions[occ]));
    $("bouquets").innerHTML = list.map((b, k) => `
      <article class="bq" style="animation-delay:${k * 0.06}s">
        <div class="bq-img"><img src="${img(b.img, 600, 750)}" alt="${esc(b.name)}" loading="lazy">${b.hit ? '<span class="bq-hit">Najczęściej wybierany</span>' : ""}</div>
        <div class="bq-body">
          <h3>${esc(b.name)}</h3>
          <p>${esc(b.desc)}</p>
          <div class="bq-foot"><span class="price">od ${b.price} ${esc(S.currency)}</span><a href="#zamow" class="bq-btn" data-i="${b.i}">Zamów</a></div>
        </div>
      </article>`).join("");
  }
  $("occasions").addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (b) { occ = +b.dataset.i; renderBouquets(); } });
  $("bouquets").addEventListener("click", (e) => {
    const a = e.target.closest(".bq-btn"); if (!a) return;
    fBouquet.value = a.dataset.i; syncBudget();
  });
  if (S.demo) $("bqNote").textContent = "Bukiety i ceny przykładowe. Kwiaciarnia wpisze swoje propozycje.";

  // ---------- inspiracja ----------
  $("insp1").src = img(S.bouquets[1].img, 400, 400);
  $("insp2").src = img(S.bouquets[0].img, 400, 400);
  $("floristName").textContent = S.floristName || "nas";
  $("inspBtn").href = "sms:" + S.contacts.phoneRaw + "?body=" + encodeURIComponent("Dzień dobry, przesyłam zdjęcie inspiracji. Czy da się zrobić coś podobnego? Budżet ok. ... zł.");

  // ---------- pogrzeb ----------
  $("funeral").innerHTML = S.funeral.map((f) => `
    <div class="fn reveal">
      <h3>${esc(f.name)}</h3>
      <p>${esc(f.text)}</p>
      <span class="fn-price">${esc(f.price)}</span>
    </div>`).join("");

  // ---------- opinie ----------
  $("reviewsEyebrow").textContent = S.rating.value + " ★ · " + S.rating.count + " opinii w Google";
  $("reviews").innerHTML = S.reviews.map((r) => `
    <figure class="review reveal">
      <div class="stars">★★★★★</div>
      <blockquote>„${esc(r.text)}”</blockquote>
      <figcaption>${esc(r.author)}</figcaption>
    </figure>`).join("");

  // ---------- kontakt ----------
  $("address").innerHTML = esc(S.contacts.address) + "<small>" + esc(S.contacts.city) + "</small>";
  const today = new Date().getDay();
  $("hours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => {
    const h = S.hours[d];
    return `<tr class="${d === today ? "today" : ""}"><td>${DAYS[d]}</td><td>${h ? h[0] + "–" + h[1] : "zamknięte"}</td></tr>`;
  }).join("");
  $("map").src = "https://www.google.com/maps?q=" + encodeURIComponent(S.contacts.mapsQuery) + "&output=embed";
  $("footer").textContent = "© " + new Date().getFullYear() + " " + S.name + " · " + S.contacts.address + ", " + S.contacts.city;

  // ---------- zamówienie ----------
  const O = S.order;
  const fBouquet = $("fBouquet"), fBudget = $("fBudget");
  fBouquet.innerHTML = `<option value="">Dobierzcie za mnie (podam budżet)</option>` +
    S.bouquets.map((b, i) => `<option value="${i}">${esc(b.name)} · od ${b.price} zł</option>`).join("");
  Object.assign(fBudget, { min: O.budgetMin, max: O.budgetMax, step: O.budgetStep, value: O.budgetDefault });
  const paintRange = () => {
    const p = ((fBudget.value - fBudget.min) / (fBudget.max - fBudget.min)) * 100;
    fBudget.style.setProperty("--p", p + "%");
    $("budgetVal").textContent = fBudget.value + " zł";
  };
  function syncBudget() {
    const b = S.bouquets[fBouquet.value];
    if (b && +fBudget.value < b.price) fBudget.value = b.price;
    paintRange();
  }
  fBudget.addEventListener("input", paintRange);
  fBouquet.addEventListener("change", syncBudget);
  paintRange();

  let mode = "odbior";
  document.querySelector(".toggle").addEventListener("click", (e) => {
    const b = e.target.closest(".pill"); if (!b) return;
    mode = b.dataset.mode;
    document.querySelectorAll(".toggle .pill").forEach((p) => { p.classList.toggle("on", p === b); p.setAttribute("aria-checked", p === b); });
    $("addrWrap").hidden = mode !== "dostawa";
  });

  let date = null;
  function renderDays() {
    const list = [];
    const d = new Date();
    for (let i = 0; i < 14 && list.length < 7; i++, d.setDate(d.getDate() + 1)) {
      const h = S.hours[d.getDay()];
      if (!h) continue;
      if (i === 0 && nowMin() > toMin(h[1]) - 60) continue; // dziś za późno
      list.push({ key: iso(d), i, dow: d.getDay(), label: d.getDate() + "." + pad(d.getMonth() + 1) });
    }
    if (!list.find((x) => x.key === date)) date = list[0] && list[0].key;
    $("days").innerHTML = list.map((x) => `
      <button type="button" class="pill day ${x.key === date ? "on" : ""}" data-date="${x.key}" role="radio" aria-checked="${x.key === date}">
        <span>${x.i === 0 ? "Dziś" : x.i === 1 ? "Jutro" : DAYS_SHORT[x.dow]}</span><strong>${x.label}</strong>
      </button>`).join("");
  }
  $("days").addEventListener("click", (e) => { const b = e.target.closest(".day"); if (b) { date = b.dataset.date; renderDays(); } });
  renderDays();

  $("booking").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("fName").value.trim(), phone = $("fPhone").value.trim(), addr = $("fAddr").value.trim(), card = $("fCard").value.trim(), err = $("formError");
    if (mode === "dostawa" && addr.length < 5) return (err.textContent = "Podaj adres dostawy.");
    if (!name) return (err.textContent = "Podaj imię.");
    if (phone.replace(/\D/g, "").length < 9) return (err.textContent = "Podaj poprawny numer telefonu.");
    err.textContent = "";
    const b = S.bouquets[fBouquet.value];
    const d = new Date(date + "T12:00");
    const dateTxt = DAYS[d.getDay()].toLowerCase() + ", " + d.toLocaleDateString("pl-PL", { day: "numeric", month: "long" });
    const what = b ? b.name : "bukiet dobrany przez florystkę";
    const how = mode === "dostawa" ? "dostawa: " + addr : "odbiór w kwiaciarni";
    const msg = `Dzień dobry, zamawiam: ${what}, budżet ${fBudget.value} zł, ${dateTxt}, ${how}.` + (card ? ` Bilecik: "${card}".` : "") + ` ${name}, tel. ${phone}`;
    $("bookedSummary").textContent = `${what} · ${fBudget.value} zł · ${dateTxt} · ${how}`;
    $("smsBtn").href = "sms:" + S.contacts.phoneRaw + "?body=" + encodeURIComponent(msg);
    if (S.demo) $("bookedNote").textContent = "W wersji docelowej zamówienia mogą przychodzić na e-mail albo do arkusza, z potwierdzeniem SMS dla klienta.";
    $("booking").hidden = true;
    $("booked").hidden = false;
    $("booked").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  });

  // ---------- animacje przy przewijaniu ----------
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  renderBouquets();
  document.querySelectorAll(".section h2, .section .eyebrow, .lead, .booking, .contact > *, .chips, .inspire-art").forEach((el) => el.classList.add("reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const sib = [...en.target.parentElement.children].filter((x) => x.classList.contains("reveal"));
        en.target.style.transitionDelay = Math.min(sib.indexOf(en.target), 5) * 80 + "ms";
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
