/* Szablon usługi: strona z SITE (site.config.js). Kalkulator ceny + zamówienie, usługi, FAQ, kontakt. */
(function () {
  const S = SITE;
  const C = S.contacts;
  const K = S.calc;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const emph = (s) => esc(s).replace(/\*(.+?)\*/g, "<em>$1</em>");
  const DAYS = ["Niedziela", "Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"];
  const DAYS_SHORT = ["Nd", "Pn", "Wt", "Śr", "Cz", "Pt", "Sb"];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const smooth = reduceMotion ? "auto" : "smooth";
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
  const zl = (n) => n.toLocaleString("pl-PL");

  const hasPhone = !!C.phoneRaw;
  const tel = hasPhone ? "tel:" + C.phoneRaw : "#kontakt";

  // proste ikony SVG (linie)
  const ICONS = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    office: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2"/>',
    brush: '<path d="M14 4l6 6-7 7-6-6z"/><path d="M7 11l-3 3c-1 1-1 3 0 4s3 1 4 0l3-3"/>',
    window: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M12 3v18M4 12h16"/>',
    sofa: '<path d="M4 12V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3"/><path d="M2 12h20v5H2z"/><path d="M5 17v2M19 17v2"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l2 2M15 8l2 2"/>',
  };

  // ---------- podpowiedź (toast) ----------
  const toast = document.createElement("div");
  toast.className = "toast"; toast.setAttribute("role", "status");
  document.body.appendChild(toast);
  let toastT;
  function say(msg) { toast.textContent = msg; toast.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("show"), 3600); }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-contact]");
    if (!a || hasPhone) return;
    e.preventDefault();
    say("To demo: na Twojej stronie ten przycisk zadzwoni albo napisze na Twój numer.");
  });

  // ---------- wysyłka zgłoszeń ----------
  async function send(payload) {
    if (!S.leadEndpoint) return false;
    try {
      const r = await fetch(S.leadEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, page: location.pathname }) });
      return r.ok;
    } catch (_) { return false; }
  }
  function fallbackLinks(msg) {
    const links = [];
    if (C.whatsapp) links.push(`<a class="btn" data-contact target="_blank" rel="noopener" href="https://wa.me/${esc(C.whatsapp)}?text=${encodeURIComponent(msg)}">Wyślij na WhatsApp</a>`);
    links.push(`<a class="btn ${C.whatsapp ? "btn-ghost" : ""}" data-contact href="${hasPhone ? "sms:" + esc(C.phoneRaw) + "?body=" + encodeURIComponent(msg) : "#"}">Wyślij SMS</a>`);
    return `<div class="hero-actions">${links.join("")}</div>`;
  }
  const phoneOk = (p) => p.replace(/\D/g, "").length >= 9;

  // ---------- SEO (tylko strona docelowa) ----------
  if (!S.demo) {
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const ld = {
      "@context": "https://schema.org", "@type": S.schemaType || "LocalBusiness", name: S.name, telephone: C.phoneRaw, image: S.heroImage,
      areaServed: S.area.map((a) => ({ "@type": "City", name: a })),
      address: { "@type": "PostalAddress", addressLocality: S.city, addressCountry: "PL" },
      openingHoursSpecification: Object.entries(S.hours).filter(([, h]) => h).map(([d, h]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: dayNames[d], opens: h[0], closes: h[1] })),
    };
    if (S.rating) ld.aggregateRating = { "@type": "AggregateRating", ratingValue: S.rating.value.replace(",", "."), reviewCount: S.rating.count };
    const tag = document.createElement("script");
    tag.type = "application/ld+json"; tag.textContent = JSON.stringify(ld); document.head.appendChild(tag);
  }

  // ---------- demo: pasek i karta dla właściciela ----------
  if (S.demo) {
    $("demoBar").hidden = false;
    $("demoBar").textContent = S.demoText;
    const card = document.createElement("aside");
    card.className = "owner-card";
    card.innerHTML = `
      <button class="owner-x" aria-label="Zamknij">✕</button>
      <button type="button" class="owner-head" aria-expanded="false">
        <span class="eyebrow">Dla właściciela</span>
        <span class="owner-title">Co daje ta strona <span class="chev">▾</span></span>
      </button>
      <div class="owner-body"><ul>${S.ownerPitch.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        <a href="#wycena" class="btn btn-small">Sprawdź kalkulator</a></div>`;
    document.body.appendChild(card);
    const head = card.querySelector(".owner-head");
    head.onclick = () => { const o = card.classList.toggle("open"); head.setAttribute("aria-expanded", o); };
    const showCard = () => { if (window.scrollY > $("hero").offsetHeight * 0.9) { card.classList.add("show"); window.removeEventListener("scroll", showCard); } };
    window.addEventListener("scroll", showCard, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => card.classList.toggle("away", en.isIntersecting), { threshold: 0.05 }).observe($("wycena"));
    card.querySelector(".owner-x").onclick = () => card.remove();
    card.querySelector("a").addEventListener("click", () => card.remove());
  }

  // ---------- nawigacja i hero ----------
  document.title = S.name + " · " + S.tagline + " · " + S.city;
  $("logoName").textContent = S.name;
  $("logoTag").textContent = S.tagline;
  $("heroEyebrow").textContent = S.eyebrow;
  $("heroTitle").innerHTML = emph(S.heroTitle);
  $("heroText").textContent = S.heroText;
  $("heroImg").src = S.heroImage;
  $("promises").innerHTML = S.promises.map((p) => `<li>${esc(p)}</li>`).join("");
  for (const id of ["heroCall", "mbCall"]) $(id).href = tel;
  if (hasPhone) $("heroCall").textContent = "Zadzwoń: " + C.phone;
  if (S.rating) {
    $("rating").hidden = false;
    $("rating").innerHTML = '<span class="stars">★★★★★</span><strong>' + esc(S.rating.value) + "</strong> · " + S.rating.count + " opinii w " + esc(S.rating.source);
  }
  (function status() {
    const d = new Date().getDay(), h = S.hours[d];
    let t = "";
    if (h && nowMin() >= toMin(h[0]) && nowMin() < toMin(h[1])) t = `<span class="dot open"></span>Odbieramy telefon · do ${h[1]}`;
    else for (let i = 0; i < 8; i++) { const dd = (d + i) % 7, hh = S.hours[dd]; if (hh && (i > 0 || nowMin() < toMin(hh[0]))) { t = `<span class="dot"></span>Oddzwonimy ${i === 0 ? "dziś" : i === 1 ? "jutro" : DAYS[dd].toLowerCase()} od ${hh[0]}`; break; } }
    $("status").innerHTML = t;
  })();

  // ---------- kalkulator ----------
  const st = { type: K.types[0].id, area: K.area.start, extras: new Set(), freq: K.freq[0].id, day: null, part: "rano (8–12)" };
  const area = $("area");
  Object.assign(area, { min: K.area.min, max: K.area.max, step: K.area.step, value: K.area.start });
  $("areaMin").textContent = K.area.min + " " + K.area.unit;
  $("areaMax").textContent = K.area.max + " " + K.area.unit;
  $("calcNote").textContent = K.note;

  $("types").innerHTML = K.types.map((t) => `
    <button type="button" class="type" data-t="${t.id}" role="radio">
      <b>${esc(t.name)}</b><span>${esc(t.text)}</span><small>${String(t.perM2).replace(".", ",")} zł / ${K.area.unit} · min. ${t.min} zł</small>
    </button>`).join("");
  $("extras").innerHTML = K.extras.map((x) => `
    <label class="extra"><input type="checkbox" value="${x.id}"><span class="box" aria-hidden="true"></span><span class="ex-name">${esc(x.name)}</span><b>+${x.price} zł</b></label>`).join("");
  $("freq").innerHTML = K.freq.map((f) => `<button type="button" class="pill fq" data-f="${f.id}" role="radio">${esc(f.name)}${f.discount ? `<small>−${f.discount}%</small>` : ""}</button>`).join("");

  function quote(s = st) {
    const t = K.types.find((x) => x.id === s.type), f = K.freq.find((x) => x.id === s.freq);
    const ex = K.extras.filter((x) => s.extras.has(x.id));
    const base = Math.max(t.min, s.area * t.perM2);
    const full = Math.round((base + ex.reduce((a, x) => a + x.price, 0)) / 10) * 10;
    const price = Math.round(full * (1 - f.discount / 100) / 10) * 10;
    const minutes = (s.area / t.m2PerHour) * 60 + ex.reduce((a, x) => a + x.minutes, 0);
    const people = minutes > 360 ? 2 : 1;
    const hours = Math.max(1, Math.round((minutes / people / 60) * 2) / 2);
    return { t, f, ex, full, price, hours, people };
  }
  // cena w hero = przykład dla 50 m², standard, jednorazowo
  $("badgePrice").textContent = zl(quote({ ...st, area: 50, extras: new Set(), freq: K.freq[0].id }).price) + " zł";

  let shown = 0;
  function animatePrice(to) {
    const el = $("sumPrice"), from = shown; shown = to;
    if (reduceMotion) { el.textContent = zl(to); return; }
    const t0 = performance.now();
    const step = (t) => { const p = Math.min((t - t0) / 350, 1); el.textContent = zl(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function render() {
    const q = quote();
    $("types").querySelectorAll(".type").forEach((b) => { const on = b.dataset.t === st.type; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
    $("freq").querySelectorAll(".fq").forEach((b) => { const on = b.dataset.f === st.freq; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
    $("areaOut").textContent = st.area + " " + K.area.unit;
    area.style.setProperty("--fill", ((st.area - K.area.min) / (K.area.max - K.area.min)) * 100 + "%");
    animatePrice(q.price);
    $("sumOld").textContent = q.f.discount ? zl(q.full) + " zł" : "";
    $("sumTime").textContent = "ok. " + String(q.hours).replace(".", ",") + " h" + (q.people > 1 ? " · 2 osoby" : "") + (q.f.discount ? " · " + q.f.name.toLowerCase() : "");
    $("sumList").innerHTML = [`${q.t.name}, ${st.area} ${K.area.unit}`, ...q.ex.map((x) => x.name)].map((x) => `<li>${esc(x)}</li>`).join("");
  }
  // na telefonie podsumowanie jest pod opcjami, więc aktualna cena idzie na dolny pasek
  function touched() {
    render();
    const mb = $("mbBook");
    mb.href = "#summary";
    mb.textContent = "Zamów · " + zl(quote().price) + " zł";
  }
  $("types").addEventListener("click", (e) => { const b = e.target.closest(".type"); if (!b) return; st.type = b.dataset.t; touched(); });
  $("freq").addEventListener("click", (e) => { const b = e.target.closest(".fq"); if (!b) return; st.freq = b.dataset.f; touched(); });
  $("extras").addEventListener("change", (e) => { const c = e.target; c.checked ? st.extras.add(c.value) : st.extras.delete(c.value); touched(); });
  area.addEventListener("input", () => { st.area = +area.value; touched(); });
  render();

  // ---------- zamówienie ----------
  (function renderDays() {
    const list = []; const d = new Date(); d.setDate(d.getDate() + 1);
    for (let i = 1; i < 21 && list.length < 7; i++, d.setDate(d.getDate() + 1)) if (S.hours[d.getDay()]) list.push({ k: iso(d), i, dow: d.getDay(), label: d.getDate() + "." + pad(d.getMonth() + 1) });
    st.day = list[0] && list[0].k;
    const draw = () => { $("days").innerHTML = list.map((x) => `<button type="button" class="pill day ${x.k === st.day ? "on" : ""}" data-d="${x.k}" role="radio" aria-checked="${x.k === st.day}"><span>${x.i === 1 ? "Jutro" : DAYS_SHORT[x.dow]}</span><strong>${x.label}</strong></button>`).join(""); };
    $("days").addEventListener("click", (e) => { const b = e.target.closest(".day"); if (!b) return; st.day = b.dataset.d; draw(); });
    draw();
  })();
  $("partOfDay").addEventListener("click", (e) => {
    const b = e.target.closest(".seg-btn"); if (!b) return;
    st.part = b.dataset.p;
    $("partOfDay").querySelectorAll(".seg-btn").forEach((x) => x.classList.toggle("on", x === b));
  });

  $("order").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("oName").value.trim(), phone = $("oPhone").value.trim(), addr = $("oAddr").value.trim(), err = $("oError");
    if (!name) return (err.textContent = "Podaj imię.");
    if (!phoneOk(phone)) return (err.textContent = "Podaj poprawny numer telefonu.");
    err.textContent = "";
    const q = quote(), d = new Date(st.day + "T12:00");
    const dayTxt = DAYS[d.getDay()].toLowerCase() + ", " + d.toLocaleDateString("pl-PL", { day: "numeric", month: "long" }) + ", " + st.part;
    const what = `${q.t.name} ${st.area} ${K.area.unit}` + (q.ex.length ? " + " + q.ex.map((x) => x.name.toLowerCase()).join(", ") : "");
    const msg = `Dzień dobry, chcę zamówić sprzątanie: ${what}, ${q.f.name.toLowerCase()}. Cena z kalkulatora: ${q.price} zł. Termin: ${dayTxt}.${addr ? " Adres: " + addr + "." : ""} ${name}, tel. ${phone}`;
    const btn = e.submitter; if (btn) btn.disabled = true;
    const ok = $("oHp").value ? true : await send({
      type: "wycena", name, phone,
      fields: { "Usługa": what, "Częstotliwość": q.f.name, "Cena": q.price + " zł", "Czas": "ok. " + q.hours + " h", "Termin": dayTxt, "Adres": addr || "-" },
    });
    if (btn) btn.disabled = false;
    const box = $("orderDone");
    box.innerHTML = ok
      ? `<h3>Dziękujemy!</h3><p>${esc(what)} · ${zl(q.price)} zł</p><p>Oddzwonimy w ciągu godziny, żeby potwierdzić termin.</p>`
      : `<h3>Prawie gotowe</h3><p>${esc(what)} · ${zl(q.price)} zł · ${esc(dayTxt)}</p><p>Ostatni krok: wyślij gotową wiadomość jednym kliknięciem.</p>${fallbackLinks(msg)}`
        + (S.demo && !S.leadEndpoint ? `<p class="note">W wersji docelowej zgłoszenie może przychodzić prosto do Telegrama, bez dodatkowego kroku.</p>` : "");
    $("order").hidden = true; box.hidden = false;
    box.scrollIntoView({ behavior: smooth, block: "center" });
  });

  // ---------- usługi, galeria, kroki, opinie, FAQ ----------
  $("services").innerHTML = S.services.map((s) => `
    <article class="service">
      <svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[s.icon] || ICONS.home}</svg>
      <h3>${esc(s.name)}</h3><p>${esc(s.text)}</p><b>${esc(s.price)}</b>
    </article>`).join("");
  if (S.demo) $("priceNote").textContent = "Ceny przykładowe. Wpiszę Twój cennik.";
  $("gallery").innerHTML = S.gallery.map((src) => `<div class="g"><img src="${esc(src)}" alt="" loading="lazy"></div>`).join("");
  $("steps").innerHTML = S.steps.map((s) => `<li class="step"><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join("");
  if (S.rating) $("reviewsEyebrow").textContent = S.rating.value + " ★ · " + S.rating.count + " opinii";
  $("reviews").innerHTML = S.reviews.map((r) => `<figure class="review"><div class="stars">★★★★★</div><blockquote>${esc(r.text)}</blockquote><figcaption>${esc(r.author)}</figcaption></figure>`).join("");
  $("faqList").innerHTML = S.faq.map((f) => `<details class="qa"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");

  // ---------- kontakt ----------
  const btns = [`<a class="btn" data-contact href="${tel}">${hasPhone ? "Zadzwoń: " + esc(C.phone) : "Zadzwoń"}</a>`];
  if (C.whatsapp || !hasPhone) btns.push(`<a class="btn btn-ghost" data-contact target="_blank" rel="noopener" href="${C.whatsapp ? "https://wa.me/" + esc(C.whatsapp) : "#"}">WhatsApp</a>`);
  if (C.email) btns.push(`<a class="btn btn-ghost" href="mailto:${esc(C.email)}">E-mail</a>`);
  $("contactBtns").innerHTML = btns.join("");
  const today = new Date().getDay();
  $("hours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => { const h = S.hours[d]; return `<tr class="${d === today ? "today" : ""}"><td>${DAYS[d]}</td><td>${h ? h[0] + "–" + h[1] : "nieczynne"}</td></tr>`; }).join("");
  $("areaList").innerHTML = S.area.map((a) => `<li>${esc(a)}</li>`).join("");
  $("footer").textContent = "© " + new Date().getFullYear() + " " + S.name + " · " + S.tagline + " · " + S.city;

  // ---------- animacje ----------
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  document.querySelectorAll(".section h2, .section .eyebrow, .lead, .service, .step, .review, .qa, .contact > *").forEach((el) => el.classList.add("reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
  else {
    const io = new IntersectionObserver((ens) => ens.forEach((en) => { if (!en.isIntersecting) return; en.target.classList.add("in"); io.unobserve(en.target); }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  }
})();
