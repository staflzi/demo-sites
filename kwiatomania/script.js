/* Kwiatomania: strona z SITE (site.config.js). Kreator bukietu rysuje bukiet na żywo (SVG). */
(function () {
  const S = SITE;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DAYS = ["Niedziela", "Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"];
  const tel = "tel:" + S.contacts.phoneRaw;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };

  // ---------- SEO ----------
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ld = {
    "@context": "https://schema.org", "@type": "Florist", name: S.name, telephone: S.contacts.phoneRaw, email: S.contacts.email,
    image: S.heroImage, priceRange: "$$",
    address: { "@type": "PostalAddress", streetAddress: S.contacts.address + " (" + S.contacts.place + ")", addressLocality: "Zamość", postalCode: "22-400", addressCountry: "PL" },
    aggregateRating: { "@type": "AggregateRating", ratingValue: S.rating.value.replace(",", "."), reviewCount: S.rating.count },
    openingHoursSpecification: Object.entries(S.hours).filter(([, h]) => h).map(([d, h]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: dayNames[d], opens: h[0], closes: h[1] })),
    sameAs: [S.contacts.facebook, "https://www.instagram.com/" + S.contacts.instagram + "/"],
  };
  const ldTag = document.createElement("script");
  ldTag.type = "application/ld+json";
  ldTag.textContent = JSON.stringify(ld);
  document.head.appendChild(ldTag);

  // ---------- demo ----------
  if (S.demo) {
    const bar = $("demoBar");
    bar.hidden = false;
    bar.textContent = "Wersja demonstracyjna dla " + S.name + ". Zdjęcia i ceny są przykładowe.";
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
        <a href="#bukiet" class="btn btn-small">Zaprojektuj testowy bukiet</a>
      </div>`;
    document.body.appendChild(card);
    const head = card.querySelector(".owner-head");
    head.onclick = () => { const o = card.classList.toggle("open"); head.setAttribute("aria-expanded", o); };
    const showCard = () => { if (window.scrollY > $("hero").offsetHeight * 0.9) { card.classList.add("show"); window.removeEventListener("scroll", showCard); } };
    window.addEventListener("scroll", showCard, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => card.classList.toggle("away", en.isIntersecting), { threshold: 0.05 }).observe($("bukiet"));
    card.querySelector(".owner-x").onclick = () => card.remove();
    card.querySelector("a").addEventListener("click", () => card.remove());
  }

  // ---------- hero ----------
  $("heroImg").src = S.heroImage;
  $("motto").textContent = S.motto + " " + S.delivery.note + ".";
  $("heroCall").href = tel; $("heroCall").textContent = "Zadzwoń: " + S.contacts.phone;
  $("mbCall").href = tel;
  $("rating").innerHTML = '<span class="stars">★★★★★</span><strong>' + esc(S.rating.value) + "</strong> · " + S.rating.count + " opinii w " + esc(S.rating.source);
  (function status() {
    const d = new Date().getDay(), h = S.hours[d];
    let txt = "";
    if (h && nowMin() >= toMin(h[0]) && nowMin() < toMin(h[1])) txt = `<span class="dot open"></span>Teraz otwarte · do ${h[1]}`;
    else for (let i = 0; i < 8; i++) {
      const dd = (d + i) % 7, hh = S.hours[dd];
      if (hh && (i > 0 || nowMin() < toMin(hh[0]))) { txt = `<span class="dot"></span>Teraz zamknięte · otwieramy ${i === 0 ? "dziś" : i === 1 ? "jutro" : DAYS[dd].toLowerCase()} o ${hh[0]}`; break; }
    }
    $("status").innerHTML = txt;
  })();
  // spadające płatki
  if (!reduceMotion) {
    $("petals").innerHTML = Array.from({ length: 14 }, (_, i) =>
      `<i style="left:${(i * 7.3) % 100}%;animation-delay:${(i * 1.7) % 12}s;animation-duration:${10 + (i % 5) * 2}s;--s:${0.6 + (i % 4) * 0.2}"></i>`).join("");
  }

  // ---------- kreator ----------
  const st = { occasion: S.occasions[0], style: S.styles[0].id, palette: S.palettes[0].id, budget: S.budget.start, mode: "delivery" };
  $("occasions").innerHTML = S.occasions.map((o) => `<button type="button" class="chip ${o === st.occasion ? "on" : ""}" data-v="${esc(o)}">${esc(o)}</button>`).join("");
  $("styles").innerHTML = S.styles.map((s) => `<button type="button" class="card ${s.id === st.style ? "on" : ""}" data-v="${s.id}"><b>${esc(s.name)}</b><small>${esc(s.note)}</small></button>`).join("");
  $("palettes").innerHTML = S.palettes.map((p) => `<button type="button" class="swatch ${p.id === st.palette ? "on" : ""}" data-v="${p.id}" title="${esc(p.name)}">
      <span class="dots">${p.colors.map((c) => `<i style="background:${c}"></i>`).join("")}</span><small>${esc(p.name)}</small></button>`).join("");
  const range = $("budget");
  Object.assign(range, { min: S.budget.min, max: S.budget.max, step: S.budget.step, value: S.budget.start });
  $("bMin").textContent = S.budget.min + " zł"; $("bMax").textContent = S.budget.max + " zł";

  const pick = (box, key) => $(box).addEventListener("click", (e) => {
    const b = e.target.closest("button[data-v]"); if (!b) return;
    st[key] = b.dataset.v;
    $(box).querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    draw(true);
  });
  pick("occasions", "occasion"); pick("styles", "style"); pick("palettes", "palette");
  range.addEventListener("input", () => { st.budget = +range.value; draw(false); });

  document.querySelector(".mode").addEventListener("click", (e) => {
    const b = e.target.closest(".mode-btn"); if (!b) return;
    st.mode = b.dataset.mode;
    document.querySelectorAll(".mode-btn").forEach((x) => x.classList.toggle("on", x === b));
    $("addrLabel").hidden = st.mode !== "delivery";
  });
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  $("oDate").min = iso(new Date()); $("oDate").value = iso(tomorrow);

  // --- rysowanie bukietu ---
  const flowerCount = () => Math.min(22, 8 + Math.floor((st.budget - S.budget.min) / 22));
  function rose(c, r) {
    return `<circle r="${r}" fill="${c}"/><circle r="${r * 0.72}" fill="${c}" stroke="rgba(0,0,0,.12)" stroke-width="1.2"/>
      <path d="M${-r * .45} 0a${r * .45} ${r * .45} 0 1 1 ${r * .9} 0" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1.4"/>
      <circle r="${r * .22}" fill="rgba(0,0,0,.12)"/>`;
  }
  function hydrangea(c, r) {
    let s = "";
    for (let i = 0; i < 9; i++) { const a = i * 40 * Math.PI / 180, d = i === 8 ? 0 : r * .55; s += `<circle cx="${(Math.cos(a) * d).toFixed(1)}" cy="${(Math.sin(a) * d).toFixed(1)}" r="${r * .42}" fill="${c}" stroke="rgba(255,255,255,.5)" stroke-width="1"/>`; }
    return s;
  }
  function gypsophila() {
    let s = "";
    for (let i = 0; i < 6; i++) s += `<circle cx="${(Math.cos(i) * 7).toFixed(1)}" cy="${(Math.sin(i * 1.7) * 7).toFixed(1)}" r="2.6" fill="#fff"/>`;
    return s;
  }
  function draw(full) {
    const pal = S.palettes.find((p) => p.id === st.palette).colors;
    const n = flowerCount();
    const cx = 160, cy = st.style === "kosz" ? 175 : 150;
    let leaves = "", flowers = "";
    // zieleń (eukaliptus)
    for (let i = 0; i < n + 4; i++) {
      const a = (i / (n + 4)) * Math.PI * 2, R = 30 + Math.sqrt(n) * 19;
      const x = cx + Math.cos(a) * R * 1.15, y = cy + Math.sin(a) * R * 0.72;
      leaves += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="11" ry="19" fill="${i % 2 ? "#7fa88f" : "#9cc2a8"}" transform="rotate(${(a * 180 / Math.PI + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, r = 21 * Math.sqrt(i + 0.6);
      const x = cx + Math.cos(a) * r * 1.12, y = cy + Math.sin(a) * r * 0.7;
      const c = pal[i % pal.length], size = 21 + ((i * 7) % 6);
      const shape = (st.palette === "fiolet" && i % 3 === 0) || (st.palette === "mix" && i % 4 === 1) ? hydrangea(c, size + 2) : rose(c, size);
      flowers += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="fl" style="animation-delay:${full ? i * 45 : 0}ms">${shape}</g></g>`;
      if (i % 3 === 2) flowers += `<g transform="translate(${(x + 18).toFixed(1)} ${(y - 12).toFixed(1)})"><g class="fl" style="animation-delay:${full ? i * 45 + 20 : 0}ms">${gypsophila()}</g></g>`;
    }
    const paper = "#ff8fbd", paperDark = "#e0478a";
    let back = "", front = "", extra = "";
    if (st.style === "bukiet" || st.style === "prezent") {
      back = `<path d="M60 120 L160 340 L260 120 Q160 70 60 120z" fill="${paper}" opacity=".85"/>`;
      front = `<path d="M85 190 L160 345 L235 190 Q200 215 160 205 Q120 215 85 190z" fill="${paperDark}"/>
        <path d="M120 200 L160 345" stroke="rgba(255,255,255,.35)" stroke-width="2"/><path d="M200 200 L160 345" stroke="rgba(0,0,0,.1)" stroke-width="2"/>
        <path d="M140 285 q-30 -18 -38 6 q22 10 38 -6z M180 285 q30 -18 38 6 q-22 10 -38 -6z" fill="#fff" opacity=".95"/><circle cx="160" cy="286" r="7" fill="#fff"/>`;
      if (st.style === "prezent") extra = `<g class="fl" style="animation-delay:200ms">
        <rect x="232" y="150" width="22" height="80" rx="6" fill="#5a1430"/><rect x="238" y="120" width="10" height="34" rx="3" fill="#5a1430"/><rect x="232" y="175" width="22" height="22" fill="#f4d9a8"/>
        <rect x="60" y="210" width="44" height="40" rx="4" fill="#8e5cc7"/><rect x="78" y="210" width="8" height="40" fill="#ffc43d"/><path d="M82 210 q-14 -16 -20 -4 q8 6 20 4z M82 210 q14 -16 20 -4 q-8 6 -20 4z" fill="#ffc43d"/></g>`;
    } else if (st.style === "box") {
      back = `<ellipse cx="160" cy="215" rx="98" ry="22" fill="#3d1436"/>`;
      front = `<path d="M62 215 L72 330 Q160 352 248 330 L258 215 Q160 240 62 215z" fill="#2b0f2a"/><path d="M62 215 Q160 240 258 215" stroke="#ffc43d" stroke-width="3" fill="none"/>
        <text x="160" y="295" text-anchor="middle" font-family="Great Vibes, cursive" font-size="30" fill="#ffd1e4">Kwiatomania</text>`;
    } else {
      back = `<path d="M70 190 Q160 40 250 190" stroke="#b07a46" stroke-width="10" fill="none"/>`;
      front = `<path d="M55 200 L80 320 Q160 345 240 320 L265 200 Q160 225 55 200z" fill="#c8945c"/>
        ${Array.from({ length: 5 }, (_, i) => `<path d="M${62 + i * 3} ${222 + i * 22} Q160 ${248 + i * 22} ${258 - i * 3} ${222 + i * 22}" stroke="#a87442" stroke-width="5" fill="none"/>`).join("")}`;
    }
    $("bouquet").innerHTML = `<defs><filter id="sh"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-opacity=".18"/></filter></defs>
      <g filter="url(#sh)">${back}${leaves}${flowers}${front}${extra}</g>`;
    const style = S.styles.find((s) => s.id === st.style).name;
    $("stageStyle").textContent = style + " · " + st.occasion;
    $("stagePrice").textContent = st.budget + " zł";
    $("budgetVal").textContent = st.budget + " zł";
  }
  draw(true);

  $("orderForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const err = $("orderError");
    const date = $("oDate").value, addr = $("oAddr").value.trim(), cardTxt = $("oCard").value.trim();
    const name = $("oName").value.trim(), phone = $("oPhone").value.trim();
    if (!date) return (err.textContent = "Wybierz datę.");
    if (new Date(date + "T12:00").getDay() === 0) return (err.textContent = "W niedzielę kwiaciarnia jest zamknięta. Wybierz inny dzień.");
    if (st.mode === "delivery" && !addr) return (err.textContent = "Podaj adres odbiorcy.");
    if (!name) return (err.textContent = "Podaj swoje imię.");
    if (phone.replace(/\D/g, "").length < 9) return (err.textContent = "Podaj poprawny numer telefonu.");
    err.textContent = "";
    const pal = S.palettes.find((p) => p.id === st.palette).name;
    const style = S.styles.find((s) => s.id === st.style).name;
    const d = new Date(date + "T12:00");
    const dateTxt = DAYS[d.getDay()].toLowerCase() + ", " + d.toLocaleDateString("pl-PL", { day: "numeric", month: "long" });
    const how = st.mode === "delivery" ? "Dostawa: " + addr : "Odbiór w Galerii Twierdza";
    const msg = `Dzień dobry, zamawiam: ${style}, okazja: ${st.occasion}, kolory: ${pal}, budżet ok. ${st.budget} zł. ${dateTxt}. ${how}.` +
      (cardTxt ? ` Bilecik: "${cardTxt}".` : "") + ` ${name}, tel. ${phone}`;
    $("doneSummary").textContent = `${style} · ${pal} · ok. ${st.budget} zł · ${dateTxt} · ${how}`;
    $("smsBtn").href = "sms:" + S.contacts.phoneRaw + "?body=" + encodeURIComponent(msg);
    $("mailBtn").href = "mailto:" + S.contacts.email + "?subject=" + encodeURIComponent("Zamówienie bukietu: " + st.occasion) + "&body=" + encodeURIComponent(msg);
    if (S.demo) $("doneNote").textContent = "W wersji docelowej zamówienie może trafiać prosto na Wasz telefon albo e-mail.";
    $("orderForm").hidden = true;
    $("orderDone").hidden = false;
    $("orderDone").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  });

  // ---------- galeria ----------
  $("gallery").innerHTML = S.gallery.map((g, i) => `<button class="g-item g${i}" data-i="${i}"><img src="${g.src}" alt="${esc(g.label)}" loading="lazy"><span>${esc(g.label)}</span></button>`).join("");
  const lb = $("lightbox");
  $("gallery").addEventListener("click", (e) => { const b = e.target.closest(".g-item"); if (!b) return; $("lbImg").src = S.gallery[+b.dataset.i].src.replace(/w=\d+/, "w=1600"); lb.hidden = false; });
  $("lbClose").onclick = () => (lb.hidden = true);
  lb.addEventListener("click", (e) => { if (e.target === lb) lb.hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") lb.hidden = true; });

  // ---------- opinie ----------
  $("reviewsEyebrow").textContent = S.rating.value + " ★ · " + S.rating.count + " opinii";
  $("reviews").innerHTML = S.reviews.map((r) => `<figure class="review"><div class="stars">★★★★★</div><blockquote>${esc(r.text)}</blockquote><figcaption>${esc(r.author)}</figcaption></figure>`).join("");

  // ---------- kontakt ----------
  const c = S.contacts;
  $("address").innerHTML = esc(c.address) + "<small>" + esc(c.place) + ", " + esc(c.city) + "</small>";
  const today = new Date().getDay();
  $("hours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => { const h = S.hours[d]; return `<tr class="${d === today ? "today" : ""}"><td>${DAYS[d]}</td><td>${h ? h[0] + "–" + h[1] : "zamknięte"}</td></tr>`; }).join("");
  $("socials").innerHTML = `<a class="btn btn-ghost" href="${tel}">📞 ${esc(c.phone)}</a>
    <a class="btn btn-ghost" href="mailto:${esc(c.email)}">✉️ E-mail</a>
    <a class="btn btn-ghost" href="${esc(c.facebook)}" target="_blank" rel="noopener">Facebook</a>
    <a class="btn btn-ghost" href="https://www.instagram.com/${esc(c.instagram)}/" target="_blank" rel="noopener">Instagram</a>`;
  $("map").src = "https://www.google.com/maps?q=" + encodeURIComponent(c.mapsQuery) + "&output=embed";
  $("footer").textContent = "© " + new Date().getFullYear() + " " + S.name + " · " + c.place + ", " + c.address + ", " + c.city;

  // ---------- animacje ----------
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  document.querySelectorAll(".section h2, .section .eyebrow, .lead, .review, .g-item, .steps li, .contact > *").forEach((el) => el.classList.add("reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
  else {
    const io = new IntersectionObserver((ens) => ens.forEach((en) => {
      if (!en.isIntersecting) return;
      const sib = [...en.target.parentElement.children].filter((x) => x.classList.contains("reveal"));
      en.target.style.transitionDelay = Math.min(sib.indexOf(en.target), 5) * 80 + "ms";
      en.target.classList.add("in"); io.unobserve(en.target);
    }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  }
})();
