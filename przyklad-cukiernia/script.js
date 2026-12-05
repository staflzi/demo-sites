/* Bakery + cafe template: renders the page from SITE (site.config.js). */
(function () {
  const S = SITE;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DAYS = ["Niedziela", "Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"];
  const DAYS_SHORT = ["Nd", "Pn", "Wt", "Śr", "Cz", "Pt", "Sb"];
  const img = (id, w, h) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? "&h=" + h : ""}&q=80`;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
  const loc = (k) => S.locations.find((l) => l.key === k);
  const cafe = loc("kawiarnia"), shop = loc("pracownia");
  const dateTxt = (key) => { const d = new Date(key + "T12:00"); return DAYS[d.getDay()].toLowerCase() + ", " + d.toLocaleDateString("pl-PL", { day: "numeric", month: "long" }); };

  // ---------- kolory ----------
  const root = document.documentElement.style;
  for (const [k, v] of Object.entries(S.colors)) root.setProperty("--" + k, v);

  // ---------- SEO: dwie lokalizacje ----------
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ld = { "@context": "https://schema.org", "@graph": S.locations.map((l) => ({
    "@type": l.key === "kawiarnia" ? "CafeOrCoffeeShop" : "Bakery", name: S.name + " · " + l.name, telephone: l.phoneRaw, email: S.email,
    address: { "@type": "PostalAddress", streetAddress: l.address, addressLocality: "Zamość", postalCode: "22-400", addressCountry: "PL" },
    aggregateRating: { "@type": "AggregateRating", ratingValue: l.rating.replace(",", "."), reviewCount: l.count },
    openingHoursSpecification: Object.entries(l.hours).filter(([, h]) => h).map(([d, h]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: dayNames[d], opens: h[0], closes: h[1] })),
  })) };
  const ldTag = document.createElement("script");
  ldTag.type = "application/ld+json"; ldTag.textContent = JSON.stringify(ld);
  if (!S.demo) document.head.appendChild(ldTag);

  // ---------- demo + karta dla właścicielek ----------
  if (S.demo) {
    const bar = $("demoBar");
    bar.hidden = false;
    bar.textContent = S.demoText + (S.demoAuthor ? " Autor: " + S.demoAuthor : "");
    const card = document.createElement("aside");
    card.className = "owner-card";
    card.innerHTML = `
      <button class="owner-x" aria-label="Zamknij">✕</button>
      <button type="button" class="owner-head" aria-expanded="false">
        <span class="eyebrow">Dla właścicielek</span>
        <span class="owner-title">Co daje ta strona <span class="chev">▾</span></span>
      </button>
      <div class="owner-body">
        <ul>${S.ownerPitch.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        <a href="#tort" class="btn btn-small">Sprawdź zamówienie tortu</a>
      </div>`;
    document.body.appendChild(card);
    const head = card.querySelector(".owner-head");
    head.onclick = () => { const o = card.classList.toggle("open"); head.setAttribute("aria-expanded", o); };
    const showCard = () => { if (window.scrollY > $("hero").offsetHeight * 0.9) { card.classList.add("show"); window.removeEventListener("scroll", showCard); } };
    window.addEventListener("scroll", showCard, { passive: true });
    if ("IntersectionObserver" in window) {
      const forms = [$("tort"), $("warsztaty")];
      const vis = new Set();
      const io = new IntersectionObserver((ens) => { ens.forEach((en) => en.isIntersecting ? vis.add(en.target) : vis.delete(en.target)); card.classList.toggle("away", vis.size > 0); }, { threshold: 0.05 });
      forms.forEach((f) => io.observe(f));
    }
    card.querySelector(".owner-x").onclick = () => card.remove();
    card.querySelector("a").addEventListener("click", () => card.remove());
  }

  // ---------- hero ----------
  $("heroEyebrow").textContent = S.eyebrow;
  $("heroTitle").innerHTML = S.titleLines.map((l, i) =>
    `<span class="line" style="animation-delay:${0.15 + i * 0.2}s">${i === 1 ? "<em>" + esc(l) + "</em>" : esc(l)}</span>`).join("");
  $("heroText").textContent = S.heroText;
  $("heroImg").src = img(S.heroImage, 900, 900);
  $("owners").innerHTML = `Z miłością piecze: <b>${esc(S.owners)}</b> 💛`;
  $("mbCall").href = "tel:" + cafe.phoneRaw;

  const openInfo = (l) => {
    const d = new Date().getDay(), n = nowMin(), h = l.hours[d];
    if (h && n >= toMin(h[0]) && n < toMin(h[1])) return { open: true, txt: `Otwarte do ${h[1]}` };
    for (let i = 0; i < 8; i++) {
      const dd = (d + i) % 7, hh = l.hours[dd];
      if (hh && (i > 0 || n < toMin(hh[0]))) return { open: false, txt: `Otwieramy ${i === 0 ? "dziś" : i === 1 ? "jutro" : DAYS[dd].toLowerCase()} o ${hh[0]}` };
    }
    return { open: false, txt: "" };
  };
  const ci = openInfo(cafe);
  $("status").innerHTML = `<span class="dot ${ci.open ? "open" : ""}"></span>Kawiarnia: ${ci.txt}`;

  // pelargonie jak w ogródku
  const geranium = (petal, center) => {
    let s = `<g class="leaves-g"><path d="M60 118 C 52 96, 30 92, 14 98 C 22 80, 44 78, 58 92Z"/><path d="M62 118 C 70 98, 92 92, 108 96 C 100 80, 78 78, 64 92Z"/></g>`;
    const pts = [[60, 46], [40, 56], [80, 56], [48, 74], [72, 74], [60, 62]];
    pts.forEach(([x, y], i) => {
      s += `<g class="bloom" style="animation-delay:${0.8 + i * 0.12}s;transform-origin:${x}px ${y}px">`;
      for (let a = 0; a < 5; a++) {
        const r = (a * 72) * Math.PI / 180;
        s += `<circle cx="${(x + Math.cos(r) * 7).toFixed(1)}" cy="${(y + Math.sin(r) * 7).toFixed(1)}" r="7" fill="${petal}"/>`;
      }
      s += `<circle cx="${x}" cy="${y}" r="3.5" fill="${center}"/></g>`;
    });
    return s;
  };
  document.querySelector(".g1").innerHTML = geranium(S.colors.berry, "#fbe28b");
  document.querySelector(".g2").innerHTML = geranium("#e8637f", "#fbe28b");

  // ---------- lokalizacje ----------
  $("places").innerHTML = S.locations.map((l) => {
    const oi = openInfo(l);
    return `
    <article class="place reveal">
      <span class="place-kind">${l.key === "kawiarnia" ? "☕" : "🎂"}</span>
      <div>
        <h3>${esc(l.name)}</h3>
        <p class="place-addr">${esc(l.address)} · <span class="dot ${oi.open ? "open" : ""}"></span> ${esc(oi.txt)}</p>
        <p class="place-note">${esc(l.note)} · ★ ${esc(l.rating)} (${l.count})</p>
      </div>
      <a class="btn btn-ghost btn-small" href="tel:${l.phoneRaw}">${esc(l.phone)}</a>
    </article>`;
  }).join("");

  // ---------- konfigurator tortu ----------
  const C = S.cake;
  const st = { occ: 0, flav: 0, portions: 20, pickup: "pracownia", date: null };
  const chips = (el, list, cur, attr) => { el.innerHTML = list.map((x, i) => `<button type="button" class="chip ${i === cur ? "on" : ""}" data-${attr}="${i}">${esc(x)}</button>`).join(""); };
  const portions = $("portions");
  Object.assign(portions, { min: C.portionsMin, max: C.portionsMax, step: 2, value: st.portions });

  function renderCake(animate) {
    const f = C.flavors[st.flav];
    const tiers = st.portions <= 14 ? 1 : st.portions <= 32 ? 2 : 3;
    const cake = $("cake");
    cake.style.setProperty("--sponge", f.sponge);
    cake.style.setProperty("--creamc", f.cream);
    cake.style.setProperty("--berryc", f.berry);
    const widths = [100, 76, 54].slice(0, tiers);
    cake.innerHTML = widths.map((w, i) => `<div class="tier ${animate ? "pop" : ""}" style="width:${w}%;animation-delay:${i * 0.08}s">
        <span class="drip"></span>${i === tiers - 1 ? '<span class="berries"><i></i><i></i><i></i><i></i><i></i></span>' : ""}</div>`).reverse().join("");
    $("topper").textContent = C.occasions[st.occ].topper;
    const kg = (st.portions * 0.11).toFixed(1).replace(".", ",");
    $("cakeInfo").innerHTML = `${tiers} ${tiers === 1 ? "piętro" : "piętra"} · ok. ${kg} kg${$("gf").checked ? ' · <b>bez glutenu</b>' : ""}`;
    $("portionsVal").textContent = st.portions;
    portions.style.setProperty("--p", ((st.portions - C.portionsMin) / (C.portionsMax - C.portionsMin) * 100) + "%");
  }
  function renderChips() {
    chips($("occ"), C.occasions.map((o) => o.name), st.occ, "occ");
    chips($("flav"), C.flavors.map((f) => f.name), st.flav, "flav");
    $("pickup").innerHTML = S.locations.map((l) => `<button type="button" class="chip ${l.key === st.pickup ? "on" : ""}" data-pick="${l.key}">${esc(l.name)}, ${esc(l.address)}</button>`).join("");
  }
  function openDays(l, fromOffset, count, weekdaysOnly) {
    const out = [];
    const d = new Date(); d.setDate(d.getDate() + fromOffset);
    for (let i = 0; i < 40 && out.length < count; i++, d.setDate(d.getDate() + 1)) {
      const h = l.hours[d.getDay()];
      if (!h || (weekdaysOnly && (d.getDay() === 0 || d.getDay() === 6))) continue;
      out.push({ key: iso(d), dow: d.getDay(), label: d.getDate() + "." + pad(d.getMonth() + 1) });
    }
    return out;
  }
  const dayPills = (el, list, cur) => { el.innerHTML = list.map((x) => `<button type="button" class="pill day ${x.key === cur ? "on" : ""}" data-date="${x.key}"><span>${DAYS_SHORT[x.dow]}</span><strong>${x.label}</strong></button>`).join(""); };
  function renderCakeDays() {
    const list = openDays(loc(st.pickup), C.minDaysAhead, 8);
    if (!list.find((x) => x.key === st.date)) st.date = list[0] && list[0].key;
    dayPills($("cakeDays"), list, st.date);
    $("aheadNote").textContent = `(najwcześniej za ${C.minDaysAhead} dni)`;
  }
  $("occ").addEventListener("click", (e) => { const b = e.target.closest("[data-occ]"); if (b) { st.occ = +b.dataset.occ; renderChips(); renderCake(false); } });
  $("flav").addEventListener("click", (e) => { const b = e.target.closest("[data-flav]"); if (b) { st.flav = +b.dataset.flav; renderChips(); renderCake(true); } });
  $("pickup").addEventListener("click", (e) => { const b = e.target.closest("[data-pick]"); if (b) { st.pickup = b.dataset.pick; renderChips(); renderCakeDays(); } });
  $("cakeDays").addEventListener("click", (e) => { const b = e.target.closest(".day"); if (b) { st.date = b.dataset.date; renderCakeDays(); } });
  let lastTiers = 2;
  portions.addEventListener("input", () => {
    st.portions = +portions.value;
    const t = st.portions <= 14 ? 1 : st.portions <= 32 ? 2 : 3;
    renderCake(t !== lastTiers); lastTiers = t;
  });
  $("gf").addEventListener("change", () => renderCake(false));
  renderChips(); renderCake(true); renderCakeDays();

  $("cakeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("cName").value.trim(), phone = $("cPhone").value.trim(), err = $("cakeErr");
    if (!name) return (err.textContent = "Podaj imię.");
    if (phone.replace(/\D/g, "").length < 9) return (err.textContent = "Podaj poprawny numer telefonu.");
    err.textContent = "";
    const l = loc(st.pickup), desc = $("cakeDesc").value.trim();
    const parts = [C.occasions[st.occ].name, st.portions + " porcji", C.flavors[st.flav].name, $("gf").checked ? "bez glutenu" : ""].filter(Boolean);
    const msg = `Dzień dobry, chciałbym zamówić tort: ${parts.join(", ")}. Odbiór: ${l.address}, ${dateTxt(st.date)}.` + (desc ? ` Opis: ${desc}.` : "") + ` ${name}, tel. ${phone}`;
    $("cakeSummary").textContent = `${parts.join(" · ")} · odbiór ${l.address}, ${dateTxt(st.date)}`;
    $("cakeSms").href = "sms:" + l.phoneRaw + "?body=" + encodeURIComponent(msg);
    if (S.demo) $("cakeNote").textContent = "W wersji docelowej zamówienia mogą przychodzić na e-mail cukierni, razem ze zdjęciem inspiracji.";
    $("cakeForm").hidden = true; $("cakeDone").hidden = false;
    $("cakeDone").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  });

  // ---------- warsztaty ----------
  const W = S.workshops;
  $("wsTitle").innerHTML = esc(W.title).replace("piernikowe", "<em>piernikowe</em>");
  $("wsText").textContent = W.text;
  const ws = { group: 0, kids: 15, date: null };
  const kids = $("kids");
  Object.assign(kids, { min: W.kidsMin, max: W.kidsMax, step: 1, value: ws.kids });
  const renderWs = () => {
    chips($("wsGroup"), W.groups, ws.group, "g");
    $("kidsVal").textContent = ws.kids;
    kids.style.setProperty("--p", ((ws.kids - W.kidsMin) / (W.kidsMax - W.kidsMin) * 100) + "%");
    const list = openDays(cafe, 2, 8, true);
    if (!list.find((x) => x.key === ws.date)) ws.date = list[0] && list[0].key;
    dayPills($("wsDays"), list, ws.date);
  };
  $("wsGroup").addEventListener("click", (e) => { const b = e.target.closest("[data-g]"); if (b) { ws.group = +b.dataset.g; renderWs(); } });
  $("wsDays").addEventListener("click", (e) => { const b = e.target.closest(".day"); if (b) { ws.date = b.dataset.date; renderWs(); } });
  kids.addEventListener("input", () => { ws.kids = +kids.value; renderWs(); });
  renderWs();
  $("wsForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("wsName").value.trim(), phone = $("wsPhone").value.trim(), place = $("wsPlace").value.trim(), err = $("wsErr");
    if (!place) return (err.textContent = "Wpisz nazwę placówki lub grupy.");
    if (!name) return (err.textContent = "Podaj osobę kontaktową.");
    if (phone.replace(/\D/g, "").length < 9) return (err.textContent = "Podaj poprawny numer telefonu.");
    err.textContent = "";
    const msg = `Dzień dobry, zgłaszam grupę na warsztaty piernikowe: ${W.groups[ws.group]} „${place}”, ${ws.kids} dzieci, preferowany dzień: ${dateTxt(ws.date)}. ${name}, tel. ${phone}`;
    $("wsSummary").textContent = `${W.groups[ws.group]} „${place}” · ${ws.kids} dzieci · ${dateTxt(ws.date)}`;
    $("wsSms").href = "sms:" + cafe.phoneRaw + "?body=" + encodeURIComponent(msg);
    $("wsForm").hidden = true; $("wsDone").hidden = false;
  });
  // pierniczki w tle
  const ginger = `<svg viewBox="0 0 60 70"><circle cx="30" cy="14" r="11"/><path d="M12 26h36c5 0 7 7 2 9l-9 3 7 20c2 6-6 8-8 3l-10-14-10 14c-2 5-10 3-8-3l7-20-9-3c-5-2-3-9 2-9z"/><path class="icing" d="M22 30 q8 4 16 0 M25 44 q5 3 10 0" /><circle class="dotw" cx="26" cy="13" r="1.6"/><circle class="dotw" cx="34" cy="13" r="1.6"/><path class="icing" d="M25 18 q5 4 10 0"/></svg>`;
  $("gingers").innerHTML = [0, 1, 2, 3, 4].map((i) => `<span class="gm gm${i}">${ginger}</span>`).join("");

  // ---------- menu ----------
  let cat = 0;
  const renderMenu = () => {
    $("menuTabs").innerHTML = S.menu.map((c, i) => `<button type="button" class="tab ${i === cat ? "on" : ""}" data-i="${i}">${esc(c.category)}</button>`).join("");
    $("menuItems").innerHTML = S.menu[cat].items.map((m, k) => `
      <div class="mi" style="animation-delay:${k * 0.05}s"><span class="mi-name">${esc(m.name)}${m.tag ? ` <span class="tag">${esc(m.tag)}</span>` : ""}</span><span class="mi-price">${m.price} ${esc(S.currency)}</span></div>`).join("");
  };
  $("menuTabs").addEventListener("click", (e) => { const b = e.target.closest(".tab"); if (b) { cat = +b.dataset.i; renderMenu(); } });
  renderMenu();
  if (S.demo) $("menuNote").textContent = "Ceny przykładowe. Cukiernia wpisze swoją witrynę.";

  $("gallery").innerHTML = S.gallery.map((id) => `<div class="g-item"><img src="${img(id, 600, 600)}" alt="" loading="lazy"></div>`).join("");
  $("reviews").innerHTML = S.reviews.map((r) => `<figure class="review reveal"><div class="stars">★★★★★</div><blockquote>${esc(r.text)}</blockquote><figcaption>${esc(r.author)}</figcaption></figure>`).join("");

  // ---------- kontakt ----------
  const today = new Date().getDay();
  $("contact").innerHTML = S.locations.map((l) => `
    <div class="cbox reveal">
      <h3>${esc(l.name)}</h3>
      <p class="address">${esc(l.address)}<small>22-400 Zamość · <a href="tel:${l.phoneRaw}">${esc(l.phone)}</a></small></p>
      <table class="hours">${[1, 2, 3, 4, 5, 6, 0].map((d) => { const h = l.hours[d]; return `<tr class="${d === today ? "today" : ""}"><td>${DAYS[d]}</td><td>${h ? h[0] + "–" + h[1] : "zamknięte"}</td></tr>`; }).join("")}</table>
      <iframe class="map" title="Mapa: ${esc(l.address)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(l.mapsQuery || S.name + ", " + l.address + ", Zamość")}&output=embed"></iframe>
    </div>`).join("");
  $("footer").innerHTML = `© ${new Date().getFullYear()} <span class="logo-script">${esc(S.name)}</span> · ${esc(cafe.address)} · ${esc(shop.address)}${S.email ? ` · <a href="mailto:${esc(S.email)}">${esc(S.email)}</a>` : ""}`;

  // ---------- animacje ----------
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  document.querySelectorAll(".section h2, .section .eyebrow, .lead, .builder, .ws-form").forEach((el) => el.classList.add("reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const sib = [...en.target.parentElement.children].filter((x) => x.classList.contains("reveal"));
        en.target.style.transitionDelay = Math.min(sib.indexOf(en.target), 5) * 90 + "ms";
        en.target.classList.add("in");
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  }
})();
