/* Renders the page from SITE (site.config.js). Nothing client-specific lives here. */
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
  const toTime = (m) => pad(Math.floor(m / 60)) + ":" + pad(m % 60);
  const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };

  // ---------- kolory ----------
  const root = document.documentElement.style;
  root.setProperty("--accent", S.colors.accent);
  root.setProperty("--accent-dark", S.colors.accentDark);
  root.setProperty("--bg", S.colors.bg);
  root.setProperty("--surface", S.colors.surface);
  root.setProperty("--ink", S.colors.ink);
  root.setProperty("--muted", S.colors.muted);

  // ---------- SEO: dane dla Google (godziny, adres, ceny) ----------
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ld = {
    "@context": "https://schema.org",
    "@type": S.schemaType || "HairSalon",
    name: S.name,
    telephone: S.contacts.phoneRaw,
    address: { "@type": "PostalAddress", streetAddress: S.contacts.address, addressLocality: S.contacts.city.replace(/^\d{2}-\d{3}\s*/, ""), postalCode: (S.contacts.city.match(/\d{2}-\d{3}/) || [""])[0], addressCountry: "PL" },
    image: S.heroImage,
    priceRange: Math.min(...S.services.map((s) => s.price)) + "–" + Math.max(...S.services.map((s) => s.price)) + " zł",
    aggregateRating: { "@type": "AggregateRating", ratingValue: S.rating.value.replace(",", "."), reviewCount: S.rating.count },
    openingHoursSpecification: Object.entries(S.hours).filter(([, h]) => h).map(([d, h]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: dayNames[d], opens: h[0], closes: h[1] })),
  };
  const ldTag = document.createElement("script");
  ldTag.type = "application/ld+json";
  ldTag.textContent = JSON.stringify(ld);
  if (!S.demo) document.head.appendChild(ldTag);

  // ---------- pasek demo + karta dla właściciela ----------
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
      // pokaż dopiero, gdy właściciel przewinie za hero (najpierw ma zobaczyć stronę)
      const showCard = () => {
        if (window.scrollY > $("hero").offsetHeight * 0.9) {
          card.classList.add("show");
          window.removeEventListener("scroll", showCard);
        }
      };
      window.addEventListener("scroll", showCard, { passive: true });
      // nie zasłaniaj formularza rezerwacji
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(([en]) => card.classList.toggle("away", en.isIntersecting), { threshold: 0.05 })
          .observe($("rezerwacja"));
      }
      card.querySelector(".owner-x").onclick = () => card.remove();
      card.querySelector("a").addEventListener("click", () => card.remove());
    }
  }

  // ---------- nagłówek + hero ----------
  const mst = `<svg class="mst" viewBox="0 0 64 22" aria-hidden="true"><path d="M32 8c-4-6-12-8-18-4C9 7 7 13 1 12c3 6 11 10 19 7 5-2 9-5 12-9 3 4 7 7 12 9 8 3 16-1 19-7-6 1-8-5-13-8-6-4-14-2-18 4z"/></svg>`;
  $("logo").innerHTML = `${mst}<span class="lm">${esc(S.logoMain)}<b>${esc(S.logoAccent)}</b></span>`;
  $("hero").style.setProperty("--hero-img", "url('" + S.heroImage + "')");
  $("heroEyebrow").textContent = S.eyebrow;
  $("heroTitle").innerHTML = `<span class="l1">${esc(S.titleLines[0])}</span><span class="l2">${esc(S.titleLines[1])}</span>`;
  $("heroText").textContent = S.heroText;
  for (const id of ["heroCall", "contactCall", "bookedCall"]) {
    $(id).href = tel;
    $(id).textContent = "Zadzwoń: " + S.contacts.phone;
  }
  $("mbCall").href = tel;
  $("rating").innerHTML = '<span class="stars">★★★★★</span><strong>' + esc(S.rating.value) +
    '</strong> · <span id="ratingCount">' + S.rating.count + "</span> opinii w " + esc(S.rating.source);

  // status: otwarte teraz / zamknięte
  (function status() {
    const d = new Date().getDay();
    const h = S.hours[d];
    const el = $("status");
    if (h && nowMin() >= toMin(h[0]) && nowMin() < toMin(h[1])) {
      el.innerHTML = `<span class="dot open"></span>Teraz otwarte · do ${h[1]}`;
    } else {
      // najbliższe otwarcie
      for (let i = 0; i < 8; i++) {
        const dd = (d + i) % 7;
        const hh = S.hours[dd];
        if (hh && (i > 0 || nowMin() < toMin(hh[0]))) {
          const when = i === 0 ? "dziś" : i === 1 ? "jutro" : DAYS[dd].toLowerCase();
          el.innerHTML = `<span class="dot"></span>Teraz zamknięte · otwieramy ${when} o ${hh[0]}`;
          break;
        }
      }
    }
  })();

  // ---------- cennik ----------
  $("services").innerHTML = S.services.map((s) => `
    <div class="service reveal">
      <h3>${esc(s.name)}${s.tag ? `<span class="tag">${esc(s.tag)}</span>` : ""}</h3>
      <span class="price">${s.price} ${esc(S.currency)}</span>
      <p>${esc(s.desc)}</p>
      <span class="time">${s.time} min</span>
    </div>`).join("");
  if (S.demo) $("priceNote").textContent = "Ceny przykładowe. Salon wpisze swój aktualny cennik.";

  // ---------- galeria + podgląd ----------
  $("gallery").innerHTML = S.gallery.map((src, i) =>
    `<button class="g-item" data-i="${i}" aria-label="Powiększ zdjęcie ${i + 1}"><img src="${src}" alt="" loading="lazy"></button>`).join("");
  let lbIndex = 0;
  const lb = $("lightbox");
  const lbShow = (i) => {
    lbIndex = (i + S.gallery.length) % S.gallery.length;
    $("lbImg").src = S.gallery[lbIndex].replace(/w=\d+/, "w=1600");
    $("lbCount").textContent = (lbIndex + 1) + " / " + S.gallery.length;
  };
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
  lb.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) lbShow(lbIndex + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  // ---------- zespół ----------
  $("team").innerHTML = S.team.map((m) => `
    <div class="member reveal">
      <div class="avatar">${esc(m.name[0])}</div>
      <div class="member-info"><h3>${esc(m.name)}</h3><p>${esc(m.role)}</p></div>
      <a href="#rezerwacja" class="member-book" data-barber="${esc(m.name)}">Zapisz się</a>
    </div>`).join("");

  // ---------- opinie ----------
  $("reviewsEyebrow").textContent = S.rating.value + " ★ · " + S.rating.count + " opinii";
  $("reviews").innerHTML = S.reviews.map((r) => `
    <figure class="review reveal">
      <div class="stars">★★★★★</div>
      <blockquote>„${esc(r.text)}”</blockquote>
      <figcaption>${esc(r.author)}</figcaption>
    </figure>`).join("");

  // ---------- kontakt + godziny ----------
  $("address").innerHTML = esc(S.contacts.address) + (S.contacts.place ? ", " + esc(S.contacts.place) : "") +
    "<small>" + esc(S.contacts.city) + "</small>";
  const today = new Date().getDay();
  $("hours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => {
    const h = S.hours[d];
    return `<tr class="${d === today ? "today" : ""}"><td>${DAYS[d]}</td><td>${h ? h[0] + "–" + h[1] : "zamknięte"}</td></tr>`;
  }).join("");
  $("map").src = "https://www.google.com/maps?q=" + encodeURIComponent(S.contacts.mapsQuery) + "&output=embed";
  $("footer").textContent = "© " + new Date().getFullYear() + " " + S.name +
    " · " + S.contacts.address + ", " + S.contacts.city;

  // ---------- rezerwacja: dni + godziny ----------
  const fService = $("fService"), fBarber = $("fBarber");
  fService.innerHTML = S.services.map((s, i) => `<option value="${i}">${esc(s.name)} · ${s.price} ${esc(S.currency)}</option>`).join("");
  fBarber.innerHTML = `<option value="">${esc(S.anyBarber || "Dowolny")}</option>` + S.team.map((m) => `<option>${esc(m.name)}</option>`).join("");

  const state = { date: null, time: null };

  function slotsFor(dateIso) {
    const d = new Date(dateIso + "T12:00");
    const h = S.hours[d.getDay()];
    if (!h) return [];
    const dur = S.services[fService.value].time;
    let from = toMin(h[0]);
    const to = toMin(h[1]) - dur;
    if (dateIso === iso(new Date())) from = Math.max(from, Math.ceil((nowMin() + 30) / 30) * 30);
    const out = [];
    for (let m = from; m <= to; m += 30) out.push(toTime(m));
    return out;
  }

  // najbliższe 7 otwartych dni z wolnymi godzinami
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
    $("slots").innerHTML = list.map((t) =>
      `<button type="button" class="pill slot ${t === state.time ? "on" : ""}" data-time="${t}" role="radio" aria-checked="${t === state.time}">${t}</button>`).join("");
  }

  $("days").addEventListener("click", (e) => {
    const b = e.target.closest(".day"); if (!b) return;
    state.date = b.dataset.date; state.time = null; renderDays();
  });
  $("slots").addEventListener("click", (e) => {
    const b = e.target.closest(".slot"); if (!b) return;
    state.time = b.dataset.time; renderSlots(); $("formError").textContent = "";
  });
  fService.addEventListener("change", renderDays);
  renderDays();

  // "Zapisz się" przy fryzjerze wybiera go w formularzu
  $("team").addEventListener("click", (e) => {
    const a = e.target.closest(".member-book"); if (!a) return;
    fBarber.value = a.dataset.barber;
  });

  // przyciski "Zapisz dziecko" / "Zarezerwuj pakiet" wybierają usługę w formularzu
  document.querySelectorAll("[data-service]").forEach((a) => a.addEventListener("click", () => {
    const i = S.services.findIndex((s) => s.name === a.dataset.service);
    if (i >= 0) { fService.value = i; renderDays(); }
  }));

  $("booking").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("fName").value.trim();
    const phone = $("fPhone").value.trim();
    const err = $("formError");
    if (!state.date || !state.time) return (err.textContent = "Wybierz dzień i godzinę.");
    if (!name) return (err.textContent = "Podaj imię.");
    if (phone.replace(/\D/g, "").length < 9) return (err.textContent = "Podaj poprawny numer telefonu.");
    err.textContent = "";

    const s = S.services[fService.value];
    const d = new Date(state.date + "T12:00");
    const dateTxt = DAYS[d.getDay()].toLowerCase() + ", " + d.toLocaleDateString("pl-PL", { day: "numeric", month: "long" });
    const who = fBarber.value ? " u " + fBarber.value.replace(/a$/, "i") : "";
    const msg = `Dzień dobry, chciałbym zarezerwować: ${s.name}${who}, ${dateTxt}, godz. ${state.time}. ${name}, tel. ${phone}`;

    $("bookedSummary").textContent = `${s.name}${who} · ${dateTxt}, ${state.time} · ${name}`;
    $("smsBtn").href = "sms:" + S.contacts.phoneRaw + "?body=" + encodeURIComponent(msg);
    if (S.demo) $("bookedNote").textContent = "W wersji docelowej rezerwacja może trafiać prosto do kalendarza salonu, z przypomnieniem SMS dla klienta.";
    $("booking").hidden = true;
    $("booked").hidden = false;
    $("booked").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  });

  // ---------- animacje ----------
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  document.querySelectorAll(".section h2, .section .eyebrow, .lead, .booking, .contact > *").forEach((el) => el.classList.add("reveal"));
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

    // licznik opinii
    const rc = $("ratingCount");
    const target = S.rating.count, t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / 1400, 1);
      rc.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
})();
