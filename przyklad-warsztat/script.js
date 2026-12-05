/* Car repair template: renders the page from SITE (site.config.js). */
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

  // proste ikony SVG (linie), bez zewnętrznych bibliotek
  const ICONS = {
    oil: '<path d="M4 15h10l4-4h2v2l-3 5H4z"/><path d="M8 15V9h4l2 2"/><path d="M20 6c0 1.5-1 2.5-1 3.5a1 1 0 0 0 2 0C21 8.5 20 7.5 20 6z"/>',
    scan: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M7 13l3-3 2 2 4-4"/><path d="M8 21h8M12 17v4"/>',
    brake: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M5 6.5A9 9 0 0 1 9 4"/>',
    battery: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M7 7V5h3v2M14 7V5h3v2M7 13h3M15.5 11.5v3M14 13h3"/>',
    snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
    spring: '<path d="M7 4h10M7 20h10"/><path d="M8 6l8 2-8 2 8 2-8 2 8 2"/>',
    belt: '<circle cx="7" cy="12" r="3.5"/><circle cx="17" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/><path d="M7 8.5 16 4.6M7 15.5l9 3.9M19.4 8v8"/>',
    check: '<path d="M3 13l2-5h14l2 5v4H3z"/><circle cx="7.5" cy="17" r="1.6"/><circle cx="16.5" cy="17" r="1.6"/><path d="M9 11l2 2 4-4"/>',
  };

  // ---------- kolory ----------
  const root = document.documentElement.style, c = S.colors;
  for (const [k, v] of Object.entries({ accent: c.accent, "on-accent": c.onAccent, ink: c.ink, graphite: c.graphite, bg: c.bg, surface: c.surface, muted: c.muted })) if (v) root.setProperty("--" + k, v);

  // ---------- SEO ----------
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ld = {
    "@context": "https://schema.org", "@type": S.schemaType || "AutoRepair", name: S.name + " " + (S.owner || ""), telephone: S.contacts.phoneRaw, image: S.heroImage,
    address: { "@type": "PostalAddress", streetAddress: S.contacts.address, addressLocality: S.contacts.city.replace(/^\d{2}-\d{3}\s*/, ""), postalCode: (S.contacts.city.match(/\d{2}-\d{3}/) || [""])[0], addressCountry: "PL" },
    aggregateRating: { "@type": "AggregateRating", ratingValue: S.rating.value.replace(",", "."), reviewCount: S.rating.count },
    openingHoursSpecification: Object.entries(S.hours).filter(([, h]) => h).map(([d, h]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: dayNames[d], opens: h[0], closes: h[1] })),
  };
  const ldTag = document.createElement("script");
  ldTag.type = "application/ld+json"; ldTag.textContent = JSON.stringify(ld);
  if (!S.demo) document.head.appendChild(ldTag);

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
          <span class="eyebrow">Dla właściciela</span>
          <span class="owner-title">Co daje ta strona <span class="chev">▾</span></span>
        </button>
        <div class="owner-body">
          <ul>${S.ownerPitch.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
          <a href="#usterka" class="btn btn-small">Sprawdź formularz</a>
        </div>`;
      document.body.appendChild(card);
      const head = card.querySelector(".owner-head");
      head.onclick = () => { const o = card.classList.toggle("open"); head.setAttribute("aria-expanded", o); };
      const showCard = () => { if (window.scrollY > $("hero").offsetHeight * 0.9) { card.classList.add("show"); window.removeEventListener("scroll", showCard); } };
      window.addEventListener("scroll", showCard, { passive: true });
      if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => card.classList.toggle("away", en.isIntersecting), { threshold: 0.05 }).observe($("usterka"));
      card.querySelector(".owner-x").onclick = () => card.remove();
      card.querySelector("a").addEventListener("click", () => card.remove());
    }
  }

  // ---------- hero ----------
  $("heroEyebrow").textContent = S.eyebrow;
  $("heroTitle").innerHTML = S.titleLines.map((l, i) =>
    `<span class="line" style="animation-delay:${0.15 + i * 0.12}s">${i === S.titleAccentLine ? `<span class="hl">${esc(l)}</span>` : esc(l)}</span>`).join("");
  $("heroText").textContent = S.heroText;
  $("heroImg").src = S.heroImage;
  for (const id of ["heroCall", "contactCall", "bookedCall"]) { $(id).href = tel; $(id).textContent = "Zadzwoń: " + S.contacts.phone; }
  $("mbCall").href = tel;
  $("rating").innerHTML = `<span class="stars">★★★★★</span><strong>${esc(S.rating.value)}</strong> · <span id="ratingCount">${S.rating.count}</span> opinii w ${esc(S.rating.source)}`;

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

  // wskaźnik „diagnostyka”: podziałka + licznik
  const ticks = document.querySelector(".g-ticks");
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * (1 - i / 10), r1 = 80, r2 = i % 5 === 0 ? 66 : 72;
    const x1 = 100 + r1 * Math.cos(a), y1 = 110 - r1 * Math.sin(a), x2 = 100 + r2 * Math.cos(a), y2 = 110 - r2 * Math.sin(a);
    ticks.insertAdjacentHTML("beforeend", `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`);
  }
  if (!reduceMotion) {
    const gv = $("gaugeVal"), t0 = performance.now() + 600;
    const tick = (t) => {
      const p = Math.max(0, Math.min((t - t0) / 1800, 1));
      gv.textContent = Math.round(100 * (1 - Math.pow(1 - p, 3))) + "%";
      if (p < 1) requestAnimationFrame(tick); else gv.textContent = "OK";
    };
    requestAnimationFrame(tick);
  } else $("gaugeVal").textContent = "OK";

  // pasek obietnic
  $("promises").innerHTML = [...S.promises, ...S.promises].map((p) => `<span>${esc(p)}</span>`).join("");

  // ---------- kroki ----------
  $("steps").insertAdjacentHTML("beforeend", S.steps.map((s, i) => `
    <div class="step reveal">
      <span class="step-num">${pad(i + 1)}</span>
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.text)}</p>
    </div>`).join(""));

  // ---------- usługi ----------
  $("services").innerHTML = S.services.map((s) => `
    <div class="svc reveal">
      <svg class="svc-ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[s.icon] || ""}</svg>
      <h3>${esc(s.name)}</h3>
      <span class="svc-price">${esc(s.price)}</span>
    </div>`).join("");
  if (S.demo) $("priceNote").textContent = "Ceny przykładowe. Warsztat wpisze swój aktualny cennik.";

  // ---------- galeria ----------
  $("gallery").innerHTML = S.gallery.map((id) => `<div class="g-item"><img src="${img(id, 700, 520)}" alt="" loading="lazy"></div>`).join("");

  // ---------- opinie ----------
  $("reviewsEyebrow").textContent = S.rating.value + " ★ · " + S.rating.count + " opinii";
  $("reviews").innerHTML = S.reviews.map((r) => `
    <figure class="review reveal">
      <div class="stars">★★★★★</div>
      <blockquote>${esc(r.text)}</blockquote>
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
  $("footer").textContent = "© " + new Date().getFullYear() + " " + S.name + " " + (S.owner || "") + " · " + S.contacts.address + ", " + S.contacts.city;

  // ---------- zgłoszenie usterki ----------
  const year = new Date().getFullYear();
  $("fYear").innerHTML = `<option value="">wybierz</option>` + Array.from({ length: 30 }, (_, i) => `<option>${year - i}</option>`).join("") + `<option>starszy</option>`;
  const chosen = new Set();
  $("probs").innerHTML = S.problems.map((p) => `<button type="button" class="prob" aria-pressed="false">${esc(p)}</button>`).join("");
  $("probs").addEventListener("click", (e) => {
    const b = e.target.closest(".prob"); if (!b) return;
    const v = b.textContent;
    chosen.has(v) ? chosen.delete(v) : chosen.add(v);
    b.classList.toggle("on", chosen.has(v)); b.setAttribute("aria-pressed", chosen.has(v));
  });

  let date = null;
  function renderDays() {
    const list = [];
    const d = new Date();
    for (let i = 0; i < 14 && list.length < 6; i++, d.setDate(d.getDate() + 1)) {
      const h = S.hours[d.getDay()];
      if (!h || (i === 0 && nowMin() > toMin(h[1]) - 60)) continue;
      list.push({ key: iso(d), i, dow: d.getDay(), label: d.getDate() + "." + pad(d.getMonth() + 1) });
    }
    if (!list.find((x) => x.key === date)) date = list[0] && list[0].key;
    $("days").innerHTML = list.map((x) => `
      <button type="button" class="day ${x.key === date ? "on" : ""}" data-date="${x.key}" role="radio" aria-checked="${x.key === date}">
        <span>${x.i === 0 ? "Dziś" : x.i === 1 ? "Jutro" : DAYS_SHORT[x.dow]}</span><strong>${x.label}</strong>
      </button>`).join("");
  }
  $("days").addEventListener("click", (e) => { const b = e.target.closest(".day"); if (b) { date = b.dataset.date; renderDays(); } });
  renderDays();

  $("booking").addEventListener("submit", (e) => {
    e.preventDefault();
    const car = $("fCar").value.trim(), yr = $("fYear").value, desc = $("fDesc").value.trim();
    const name = $("fName").value.trim(), phone = $("fPhone").value.trim(), err = $("formError");
    if (car.length < 2) return (err.textContent = "Wpisz markę i model auta.");
    if (!chosen.size && desc.length < 3) return (err.textContent = "Zaznacz, co się dzieje, albo opisz usterkę.");
    if (!name) return (err.textContent = "Podaj imię.");
    if (phone.replace(/\D/g, "").length < 9) return (err.textContent = "Podaj poprawny numer telefonu.");
    err.textContent = "";
    const d = new Date(date + "T12:00");
    const dateTxt = DAYS[d.getDay()].toLowerCase() + ", " + d.toLocaleDateString("pl-PL", { day: "numeric", month: "long" });
    const carTxt = car + (yr ? " (" + yr + ")" : "");
    const probs = [...chosen].join(", ");
    const msg = `Dzień dobry, auto: ${carTxt}. Problem: ${probs || "-"}${desc ? ". Opis: " + desc : ""}. Mogę przyjechać: ${dateTxt}. ${name}, tel. ${phone}`;
    $("bookedSummary").textContent = `${carTxt} · ${probs || "opis w wiadomości"} · ${dateTxt}`;
    $("smsBtn").href = "sms:" + S.contacts.phoneRaw + "?body=" + encodeURIComponent(msg);
    if (S.demo) $("bookedNote").textContent = "W wersji docelowej zgłoszenia mogą przychodzić na e-mail albo do arkusza, z potwierdzeniem SMS dla klienta.";
    $("booking").hidden = true;
    $("booked").hidden = false;
    $("booked").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  });

  // ---------- animacje przy przewijaniu ----------
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  document.querySelectorAll(".section h2, .section .eyebrow, .lead, .booking, .contact > *").forEach((el) => el.classList.add("reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
    $("stepsFill").style.transform = "scaleX(1)";
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const sib = [...en.target.parentElement.children].filter((x) => x.classList.contains("reveal"));
        en.target.style.transitionDelay = Math.min(sib.indexOf(en.target), 7) * 70 + "ms";
        en.target.classList.add("in");
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    // linia postępu kroków rośnie przy przewijaniu
    const stepsEl = $("steps"), fill = $("stepsFill");
    const onStepScroll = () => {
      const r = stepsEl.getBoundingClientRect();
      const p = Math.min(Math.max((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3), 0), 1);
      fill.style.transform = `scaleX(${p})`;
    };
    window.addEventListener("scroll", onStepScroll, { passive: true });
    onStepScroll();
    const rc = $("ratingCount"), target = S.rating.count, t0 = performance.now();
    const tk = (t) => { const p = Math.min((t - t0) / 1400, 1); rc.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tk); };
    requestAnimationFrame(tk);
  }
})();
