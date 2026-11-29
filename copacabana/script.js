/* Strona CopaCabana: wszystko z SITE (site.config.js). Koszyk liczy promocje, dowóz i opakowania. */
(function () {
  const S = SITE;
  const R = S.rules;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DAYS = ["Niedziela", "Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"];
  const tel = "tel:" + S.contacts.phoneRaw;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = (n) => String(n).padStart(2, "0");
  const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
  const money = (v) => (Math.round(v * 100) / 100).toFixed(Number.isInteger(Math.round(v * 100) / 100) ? 0 : 2).replace(".", ",") + " " + S.currency;

  // ---------- SEO ----------
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ld = {
    "@context": "https://schema.org", "@type": "Restaurant", name: S.name, servesCuisine: "Burgers",
    telephone: S.contacts.phoneRaw, image: S.heroImage, priceRange: "$$",
    address: { "@type": "PostalAddress", streetAddress: S.contacts.address, addressLocality: "Zamość", postalCode: "22-400", addressCountry: "PL" },
    aggregateRating: { "@type": "AggregateRating", ratingValue: S.rating.value.replace(",", "."), reviewCount: S.rating.count },
    openingHoursSpecification: Object.entries(S.hours).filter(([, h]) => h).map(([d, h]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: dayNames[d], opens: h[0], closes: h[1] === "24:00" ? "23:59" : h[1] })),
    hasMenu: { "@type": "Menu", hasMenuSection: { "@type": "MenuSection", name: "Burgery", hasMenuItem: S.burgers.map((b) => ({ "@type": "MenuItem", name: b.name, description: b.desc, offers: { "@type": "Offer", price: b.solo, priceCurrency: "PLN" } })) } },
  };
  const ldTag = document.createElement("script");
  ldTag.type = "application/ld+json";
  ldTag.textContent = JSON.stringify(ld);
  document.head.appendChild(ldTag);

  // ---------- pasek demo + karta dla właściciela ----------
  if (S.demo) {
    const bar = $("demoBar");
    bar.hidden = false;
    bar.textContent = "Wersja demonstracyjna dla " + S.name + ". Menu przepisane z karty z lipca 2025, zdjęcia przykładowe.";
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
        <a href="#menu" class="btn btn-small">Złóż testowe zamówienie</a>
      </div>`;
    document.body.appendChild(card);
    const head = card.querySelector(".owner-head");
    head.onclick = () => { const o = card.classList.toggle("open"); head.setAttribute("aria-expanded", o); };
    const showCard = () => { if (window.scrollY > $("hero").offsetHeight * 0.9) { card.classList.add("show"); window.removeEventListener("scroll", showCard); } };
    window.addEventListener("scroll", showCard, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => card.classList.toggle("away", en.isIntersecting), { threshold: 0.05 }).observe($("zamow"));
    }
    card.querySelector(".owner-x").onclick = () => card.remove();
    card.querySelector("a").addEventListener("click", () => card.remove());
  }

  // ---------- hero ----------
  $("burgerPhoto").style.backgroundImage = "url('" + S.heroImage + "')";
  for (const id of ["heroCall", "contactCall", "doneCall"]) { $(id).href = tel; $(id).textContent = "Zadzwoń: " + S.contacts.phone; }
  $("mbCall").href = tel;
  $("rating").innerHTML = '<span class="stars">★★★★★</span><strong>' + esc(S.rating.value) + "</strong> · " + S.rating.count + " opinii w " + esc(S.rating.source);

  function openState() {
    const d = new Date().getDay(), h = S.hours[d];
    if (h && nowMin() >= toMin(h[0]) && nowMin() < toMin(h[1])) return { open: true, text: "Teraz otwarte · do " + h[1] };
    for (let i = 0; i < 8; i++) {
      const dd = (d + i) % 7, hh = S.hours[dd];
      if (hh && (i > 0 || nowMin() < toMin(hh[0]))) {
        const when = i === 0 ? "dziś" : i === 1 ? "jutro" : DAYS[dd].toLowerCase();
        return { open: false, text: "Teraz zamknięte · otwieramy " + when + " o " + hh[0], when: when + " o " + hh[0] };
      }
    }
    return { open: false, text: "" };
  }
  const st = openState();
  $("status").innerHTML = `<span class="dot ${st.open ? "open" : ""}"></span>${esc(st.text)}`;

  // ---------- promocje: dzień tygodnia ----------
  let promoDay = new Date().getDay(); // w demo można podejrzeć środę/czwartek w koszyku
  document.querySelectorAll(".promo[data-day]").forEach((p) => p.classList.toggle("today", +p.dataset.day === promoDay));

  // ---------- menu ----------
  const cats = ["Burgery", ...Object.keys(S.menu)];
  let cat = "Burgery";
  $("tabs").innerHTML = cats.map((c) => `<button type="button" class="tab ${c === cat ? "on" : ""}" data-cat="${esc(c)}" role="tab" aria-selected="${c === cat}">${esc(c)}</button>`).join("");
  $("swapNote").textContent = S.swapNote;

  function renderMenu() {
    const grid = $("menuGrid");
    if (cat === "Burgery") {
      grid.className = "menu-grid burgers";
      grid.innerHTML = S.burgers.map((b, i) => `
        <article class="item burger">
          <div class="item-top">
            <h3>${esc(b.name)} ${b.hot ? '<span class="chili" title="Ostry">🌶</span>' : ""}</h3>
            <span class="g">${b.g} g</span>
          </div>
          ${b.tag ? `<span class="tag">${esc(b.tag)}</span>` : ""}
          <p>${esc(b.desc)}</p>
          <div class="add-row">
            <button type="button" class="add" data-b="${i}" data-v="solo">Solo <b>${b.solo} zł</b></button>
            <button type="button" class="add main" data-b="${i}" data-v="fries">Z frytkami <b>${b.fries} zł</b></button>
          </div>
        </article>`).join("");
    } else {
      grid.className = "menu-grid simple";
      grid.innerHTML = S.menu[cat].map((m, i) => `
        <article class="item">
          <div class="item-top"><h3>${esc(m.name)}</h3><span class="g">${esc(m.g)}</span></div>
          ${m.desc ? `<p>${esc(m.desc)}</p>` : ""}
          <div class="add-row"><button type="button" class="add main" data-c="${esc(cat)}" data-i="${i}">Dodaj <b>${m.price} zł</b></button></div>
        </article>`).join("");
    }
    grid.querySelectorAll(".item").forEach((el, i) => { el.style.animationDelay = Math.min(i, 8) * 40 + "ms"; });
  }
  $("tabs").addEventListener("click", (e) => {
    const b = e.target.closest(".tab"); if (!b) return;
    cat = b.dataset.cat;
    $("tabs").querySelectorAll(".tab").forEach((t) => { t.classList.toggle("on", t === b); t.setAttribute("aria-selected", t === b); });
    renderMenu();
  });
  renderMenu();

  // ---------- koszyk ----------
  const cart = []; // {key, name, unit, qty, burger, set, solo, pack}
  let mode = "pickup", km = 1;

  function add(item) {
    const ex = cart.find((c) => c.key === item.key);
    if (ex) ex.qty++; else cart.push({ ...item, qty: 1 });
    toast("Dodano: " + item.name);
    renderCart();
    const nc = $("navCart"); nc.classList.remove("bump"); void nc.offsetWidth; nc.classList.add("bump");
  }
  $("menuGrid").addEventListener("click", (e) => {
    const b = e.target.closest(".add"); if (!b) return;
    if (b.dataset.b !== undefined) {
      const bg = S.burgers[+b.dataset.b], set = b.dataset.v === "fries";
      add({ key: bg.name + (set ? "+f" : ""), name: bg.name + (set ? " z frytkami" : " solo"), unit: set ? bg.fries : bg.solo, burger: true, set, solo: bg.solo, pack: true });
    } else {
      const m = S.menu[b.dataset.c][+b.dataset.i];
      add({ key: b.dataset.c + m.name, name: m.name, unit: m.price, burger: false, set: false, pack: b.dataset.c !== "Kawa i herbata" });
    }
    const btn = b; btn.classList.add("added"); setTimeout(() => btn.classList.remove("added"), 600);
  });

  function totals() {
    const sub = cart.reduce((s, c) => s + c.unit * c.qty, 0);
    let promo = 0, promoName = "";
    if (promoDay === 3) {
      promo = cart.filter((c) => c.set).reduce((s, c) => s + c.unit * c.qty * 0.15, 0);
      if (promo) promoName = "Środa: −15% na zestawy";
    } else if (promoDay === 4) {
      const prices = cart.filter((c) => c.burger).flatMap((c) => Array(c.qty).fill(c.solo)).sort((a, b) => a - b);
      const free = Math.floor(prices.length / 4);
      promo = prices.slice(0, free).reduce((s, p) => s + p, 0);
      if (promo) promoName = "Czwartek 3+1: " + free + "× burger gratis";
    }
    const packs = mode === "pickup" || mode === "delivery" ? cart.filter((c) => c.pack).reduce((s, c) => s + c.qty, 0) * R.packaging : 0;
    const delivery = mode === "delivery" ? Math.max(0, km - R.freeKm) * R.perKm : 0;
    const total = sub - promo + packs + delivery;
    return { sub, promo, promoName, packs, delivery, total, count: cart.reduce((s, c) => s + c.qty, 0) };
  }

  function renderCart() {
    const t = totals();
    $("navCount").textContent = t.count;
    $("mbTotal").textContent = money(t.total);
    $("cartItems").innerHTML = cart.length ? cart.map((c, i) => `
      <div class="line">
        <span class="l-name">${esc(c.name)}</span>
        <span class="qty">
          <button type="button" data-i="${i}" data-d="-1" aria-label="Mniej">−</button>
          <b>${c.qty}</b>
          <button type="button" data-i="${i}" data-d="1" aria-label="Więcej">+</button>
        </span>
        <span class="l-price">${money(c.unit * c.qty)}</span>
      </div>`).join("") : `<p class="empty">Koszyk jest pusty. Dodaj coś z <a href="#menu">menu</a> 🍔</p>`;

    let hint = "";
    if (promoDay !== 3 && promoDay !== 4) hint = "Promocje działają w środy (−15% na zestawy) i czwartki (3+1).";
    else if (promoDay === 4 && !t.promo) {
      const n = cart.filter((c) => c.burger).reduce((s, c) => s + c.qty, 0);
      hint = n ? `Czwartek: dodaj jeszcze ${4 - (n % 4)} burgera, a najtańszy będzie gratis.` : "Czwartek: przy 4 burgerach najtańszy gratis.";
    } else if (promoDay === 3 && !t.promo) hint = "Środa: zestawy z frytkami są dziś 15% taniej.";

    const short = mode === "delivery" && t.sub - t.promo < R.minDelivery;
    $("sum").innerHTML = `
      <div class="s-row"><span>Produkty</span><span>${money(t.sub)}</span></div>
      ${t.promo ? `<div class="s-row promo-row"><span>${esc(t.promoName)}</span><span>−${money(t.promo)}</span></div>` : ""}
      ${t.packs ? `<div class="s-row"><span>Opakowania (${R.packaging} zł/szt.)</span><span>${money(t.packs)}</span></div>` : ""}
      ${mode === "delivery" ? `<div class="s-row"><span>Dowóz ${km} km</span><span>${t.delivery ? money(t.delivery) : "gratis"}</span></div>` : ""}
      <div class="s-row total"><span>Razem</span><span>${money(t.total)}</span></div>
      ${short ? `<p class="warn">Minimalne zamówienie w dowozie to ${R.minDelivery} zł. Brakuje ${money(R.minDelivery - (t.sub - t.promo))}.</p>` : ""}
      ${hint ? `<p class="hint">${hint}</p>` : ""}
      ${S.demo ? `<div class="preview">Podgląd dnia:
        <button type="button" data-pd="${new Date().getDay()}" class="${promoDay === new Date().getDay() ? "on" : ""}">dziś</button>
        <button type="button" data-pd="3" class="${promoDay === 3 ? "on" : ""}">środa</button>
        <button type="button" data-pd="4" class="${promoDay === 4 ? "on" : ""}">czwartek</button></div>` : ""}`;
  }

  $("cartItems").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]"); if (!b) return;
    const c = cart[+b.dataset.i];
    c.qty += +b.dataset.d;
    if (c.qty <= 0) cart.splice(+b.dataset.i, 1);
    renderCart();
  });
  $("sum").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-pd]"); if (!b) return;
    promoDay = +b.dataset.pd;
    renderCart();
  });
  document.querySelector(".mode").addEventListener("click", (e) => {
    const b = e.target.closest(".mode-btn"); if (!b) return;
    mode = b.dataset.mode;
    document.querySelectorAll(".mode-btn").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
    $("kmBox").hidden = mode !== "delivery";
    $("addrLabel").hidden = mode !== "delivery";
    renderCart();
  });
  $("km").addEventListener("input", (e) => { km = +e.target.value; $("kmVal").textContent = km + " km"; renderCart(); });
  renderCart();

  $("orderForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const err = $("orderError"), t = totals();
    const name = $("oName").value.trim(), phone = $("oPhone").value.trim(), addr = $("oAddr").value.trim(), note = $("oNote").value.trim();
    if (!cart.length) return (err.textContent = "Dodaj coś do koszyka.");
    if (mode === "delivery" && t.sub - t.promo < R.minDelivery) return (err.textContent = "Minimalne zamówienie w dowozie to " + R.minDelivery + " zł.");
    if (!name) return (err.textContent = "Podaj imię.");
    if (phone.replace(/\D/g, "").length < 9) return (err.textContent = "Podaj poprawny numer telefonu.");
    if (mode === "delivery" && !addr) return (err.textContent = "Podaj adres dowozu.");
    err.textContent = "";

    const list = cart.map((c) => c.qty + "× " + c.name).join(", ");
    const how = mode === "delivery" ? "Dowóz (" + km + " km): " + addr : "Odbiór osobisty";
    const promoTxt = t.promo ? " (" + t.promoName + ", hasło PROMOCJA)" : "";
    const msg = `Zamówienie: ${list}. ${how}. Razem ${money(t.total)}${promoTxt}. ${name}, tel. ${phone}${note ? ". Uwagi: " + note : ""}`;
    $("doneSummary").textContent = list + " · " + how + " · razem " + money(t.total);
    $("smsBtn").href = "sms:" + S.contacts.phoneRaw + "?body=" + encodeURIComponent(msg);
    const o = openState();
    $("doneNote").textContent = (o.open ? "" : "Bar jest teraz zamknięty, zamówienie przyjmiemy " + o.when + ". ") +
      (S.demo ? "W wersji docelowej zamówienie może trafiać prosto na telefon baru, bez SMS-a." : "");
    $("orderForm").hidden = true;
    $("orderDone").hidden = false;
    $("orderDone").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  });

  // ---------- toast ----------
  let tt;
  function toast(text) {
    const el = $("toast");
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(tt);
    tt = setTimeout(() => el.classList.remove("show"), 1600);
  }

  // ---------- galeria ----------
  $("gallery").innerHTML = S.gallery.map((src, i) => `<button class="g-item" data-i="${i}" aria-label="Powiększ zdjęcie ${i + 1}"><img src="${src}" alt="" loading="lazy"></button>`).join("");
  const lb = $("lightbox");
  $("gallery").addEventListener("click", (e) => {
    const b = e.target.closest(".g-item"); if (!b) return;
    $("lbImg").src = S.gallery[+b.dataset.i].replace(/w=\d+/, "w=1600");
    lb.hidden = false;
  });
  $("lbClose").onclick = () => (lb.hidden = true);
  lb.addEventListener("click", (e) => { if (e.target === lb) lb.hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") lb.hidden = true; });

  // ---------- kontakt ----------
  $("address").innerHTML = esc(S.contacts.address) + "<small>" + esc(S.contacts.city) + "</small><small class='parking'>🅿️ " + esc(S.contacts.parking) + "</small>";
  const today = new Date().getDay();
  $("hours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => {
    const h = S.hours[d];
    return `<tr class="${d === today ? "today" : ""}"><td>${DAYS[d]}</td><td>${h ? h[0] + "–" + h[1] : "odpoczywamy :)"}</td></tr>`;
  }).join("");
  $("map").src = "https://www.google.com/maps?q=" + encodeURIComponent(S.contacts.mapsQuery) + "&output=embed";
  $("footer").textContent = "© " + new Date().getFullYear() + " " + S.name + " · " + S.contacts.address + ", " + S.contacts.city;

  // ---------- animacje ----------
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  document.querySelectorAll(".section h2, .section .eyebrow, .promo, .ticket, .contact > *").forEach((el) => el.classList.add("reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      io.unobserve(en.target);
    }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  }
})();
