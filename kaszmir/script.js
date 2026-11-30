/* Kaszmir: strona z SITE (site.config.js). Beauty Plan (quiz) + cennik + zapis SMS. */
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
  const all = Object.entries(S.menu).flatMap(([cat, items]) => items.map((it) => ({ ...it, cat })));
  const find = (name) => all.find((x) => x.name === name);

  // ---------- SEO ----------
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ld = {
    "@context": "https://schema.org", "@type": "BeautySalon", name: S.name, telephone: S.contacts.phoneRaw, image: S.heroImage,
    address: { "@type": "PostalAddress", streetAddress: S.contacts.address, addressLocality: "Zamość", postalCode: "22-400", addressCountry: "PL" },
    priceRange: Math.min(...all.map((x) => x.price)) + "–" + Math.max(...all.map((x) => x.price)) + " zł",
    aggregateRating: { "@type": "AggregateRating", ratingValue: S.rating.value.replace(",", "."), reviewCount: S.rating.count },
    openingHoursSpecification: Object.entries(S.hours).filter(([, h]) => h).map(([d, h]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: dayNames[d], opens: h[0], closes: h[1] })),
    sameAs: ["https://www.instagram.com/" + S.contacts.instagram + "/"],
  };
  const ldTag = document.createElement("script");
  ldTag.type = "application/ld+json"; ldTag.textContent = JSON.stringify(ld); document.head.appendChild(ldTag);

  // ---------- demo ----------
  if (S.demo) {
    $("demoBar").hidden = false;
    $("demoBar").textContent = "Wersja demonstracyjna dla " + S.name + ". Ceny, nazwy zabiegów i zdjęcia są przykładowe.";
    const card = document.createElement("aside");
    card.className = "owner-card";
    card.innerHTML = `
      <button class="owner-x" aria-label="Zamknij">✕</button>
      <button type="button" class="owner-head" aria-expanded="false">
        <span class="eyebrow">Dla właścicielki</span>
        <span class="owner-title">Co daje ta strona <span class="chev">▾</span></span>
      </button>
      <div class="owner-body"><ul>${S.ownerPitch.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        <a href="#plan" class="btn btn-small">Sprawdź Beauty Plan</a></div>`;
    document.body.appendChild(card);
    const head = card.querySelector(".owner-head");
    head.onclick = () => { const o = card.classList.toggle("open"); head.setAttribute("aria-expanded", o); };
    const showCard = () => { if (window.scrollY > $("hero").offsetHeight * 0.9) { card.classList.add("show"); window.removeEventListener("scroll", showCard); } };
    window.addEventListener("scroll", showCard, { passive: true });
    if ("IntersectionObserver" in window) {
      const away = new Set();
      const io = new IntersectionObserver((ens) => { ens.forEach((en) => en.isIntersecting ? away.add(en.target) : away.delete(en.target)); card.classList.toggle("away", away.size > 0); }, { threshold: 0.05 });
      io.observe($("plan")); io.observe($("zapis"));
    }
    card.querySelector(".owner-x").onclick = () => card.remove();
    card.querySelector("a").addEventListener("click", () => card.remove());
  }

  // ---------- hero ----------
  $("heroImg").src = S.heroImage;
  $("heroText").textContent = S.heroText;
  for (const id of ["heroCall", "bookedCall"]) { $(id).href = tel; $(id).textContent = "Zadzwoń: " + S.contacts.phone; }
  $("mbCall").href = tel;
  $("rating").innerHTML = '<span class="stars">★★★★★</span><strong>' + esc(S.rating.value) + "</strong> · " + S.rating.count + " opinii w " + esc(S.rating.source);
  (function status() {
    const d = new Date().getDay(), h = S.hours[d];
    let t = "";
    if (h && nowMin() >= toMin(h[0]) && nowMin() < toMin(h[1])) t = `<span class="dot open"></span>Teraz otwarte · do ${h[1]}`;
    else for (let i = 0; i < 8; i++) { const dd = (d + i) % 7, hh = S.hours[dd]; if (hh && (i > 0 || nowMin() < toMin(hh[0]))) { t = `<span class="dot"></span>Teraz zamknięte · otwieramy ${i === 0 ? "dziś" : i === 1 ? "jutro" : DAYS[dd].toLowerCase()} o ${hh[0]}`; break; } }
    $("status").innerHTML = t;
  })();

  // ---------- Beauty Plan ----------
  const ans = { need: null, skin: null, extra: new Set() };
  let step = 0;
  function renderQ() {
    const q = S.quiz[step];
    $("progress").innerHTML = S.quiz.map((_, i) => `<span class="${i < step ? "done" : i === step ? "now" : ""}"></span>`).join("");
    $("qCard").innerHTML = `<p class="q-num">Pytanie ${step + 1} z ${S.quiz.length}${q.multi ? " · możesz wybrać kilka" : ""}</p>
      <h3>${esc(q.q)}</h3>
      <div class="opts ${q.options[0].icon ? "big" : ""}">${q.options.map((o) => {
        const on = q.multi ? ans.extra.has(o.v) : ans[q.key] === o.v;
        return `<button type="button" class="opt ${on ? "on" : ""}" data-v="${o.v}">${o.icon ? `<span class="ic">${o.icon}</span>` : ""}${esc(o.label)}</button>`;
      }).join("")}</div>`;
    $("qCard").classList.remove("swap"); void $("qCard").offsetWidth; $("qCard").classList.add("swap");
    $("qBack").style.visibility = step ? "visible" : "hidden";
    const ok = q.multi ? ans.extra.size > 0 : !!ans[q.key];
    $("qNext").disabled = !ok;
    $("qNext").textContent = step === S.quiz.length - 1 ? "Pokaż mój plan" : "Dalej";
  }
  $("qCard").addEventListener("click", (e) => {
    const b = e.target.closest(".opt"); if (!b) return;
    const q = S.quiz[step];
    if (q.multi) {
      if (b.dataset.v === "none") ans.extra = new Set(["none"]);
      else { ans.extra.delete("none"); ans.extra.has(b.dataset.v) ? ans.extra.delete(b.dataset.v) : ans.extra.add(b.dataset.v); }
      renderQ();
    } else {
      ans[q.key] = b.dataset.v;
      renderQ();
      if (step < S.quiz.length - 1) setTimeout(() => { step++; renderQ(); }, reduceMotion ? 0 : 280);
    }
  });
  $("qBack").onclick = () => { if (step) { step--; renderQ(); } };
  $("qNext").onclick = () => { if (step < S.quiz.length - 1) { step++; renderQ(); } else showPlan(); };
  $("qRestart").onclick = () => { ans.need = ans.skin = null; ans.extra = new Set(); step = 0; $("result").hidden = true; $("quiz").hidden = false; renderQ(); };

  let plan = [];
  function buildPlan() {
    const p = ["Konsultacja holistyczna + Beauty Plan"];
    const sens = ans.skin === "sens";
    if (ans.need === "acne") p.push("Terapia skóry trądzikowej", sens ? "Terapia światłem LED" : "Peeling chemiczny");
    if (ans.need === "glow") p.push(ans.skin === "oily" ? "Peeling chemiczny" : "Oczyszczanie wodorowe", "Terapia światłem LED");
    if (ans.need === "age") p.push(sens ? "Kobido + maska LED" : "Masaż twarzy Kobido", sens ? "Terapia światłem LED" : "Peeling chemiczny");
    if (ans.need === "relax") p.push("Masaż twarzy Kobido", "Terapia światłem LED");
    if (ans.extra.has("lash")) p.push("Laminacja rzęs");
    if (ans.extra.has("brow")) p.push("Henna i regulacja brwi");
    if (ans.extra.has("nails")) p.push("Manicure hybrydowy");
    return [...new Set(p)].map(find).filter(Boolean);
  }
  const NEED_TXT = { acne: "skóra z niedoskonałościami", glow: "blask i nawilżenie", age: "jędrność i wygładzenie", relax: "relaks i regeneracja" };
  const SERIES = { acne: "Seria 4–6 zabiegów co 2 tygodnie", glow: "Seria 3 zabiegów co 2–3 tygodnie", age: "Seria 5 zabiegów co tydzień", relax: "Raz w miesiącu dla siebie" };
  function showPlan() {
    plan = buildPlan();
    const skin = S.quiz[1].options.find((o) => o.v === ans.skin).label.toLowerCase();
    $("planCard").innerHTML = `
      <div class="pc-head"><span class="script">Beauty Plan</span><span class="pc-brand">Kaszmir</span></div>
      <p class="pc-goal">Cel: <b>${esc(NEED_TXT[ans.need])}</b> · skóra ${esc(skin)}</p>
      <ol class="pc-list">${plan.map((x, i) => `<li style="animation-delay:${i * 120}ms"><span>${esc(x.name)}</span><small>${x.time} min · ${x.price} zł</small></li>`).join("")}</ol>
      <p class="pc-series">✦ ${esc(SERIES[ans.need])}</p>`;
    $("quiz").hidden = true;
    $("result").hidden = false;
    $("result").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }
  $("bookPlan").addEventListener("click", () => {
    fService.value = all.findIndex((x) => x.name === "Konsultacja holistyczna + Beauty Plan");
    $("planChip").hidden = false;
    $("planChip").innerHTML = `✦ Beauty Plan: ${plan.map((x) => esc(x.name)).join(" · ")}`;
    renderDays();
  });
  renderQ();

  // ---------- cennik ----------
  const cats = Object.keys(S.menu);
  let cat = cats[0];
  $("tabs").innerHTML = cats.map((c) => `<button type="button" class="tab ${c === cat ? "on" : ""}" data-c="${esc(c)}" role="tab">${esc(c)}</button>`).join("");
  function renderMenu() {
    $("menu").innerHTML = S.menu[cat].map((x) => `
      <div class="m-row">
        <div><h3>${esc(x.name)}${x.tag ? `<span class="tag">${esc(x.tag)}</span>` : ""}</h3><small>${x.time} min</small></div>
        <span class="dots"></span>
        <b>${x.price} zł</b>
        <a href="#zapis" class="m-book" data-n="${esc(x.name)}">Umów</a>
      </div>`).join("");
  }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest(".tab"); if (!b) return; cat = b.dataset.c; $("tabs").querySelectorAll(".tab").forEach((t) => t.classList.toggle("on", t === b)); renderMenu(); });
  $("menu").addEventListener("click", (e) => { const a = e.target.closest(".m-book"); if (!a) return; fService.value = all.findIndex((x) => x.name === a.dataset.n); $("planChip").hidden = true; renderDays(); });
  renderMenu();
  if (S.demo) $("priceNote").textContent = "Nazwy i ceny przykładowe. Salon wpisze swój aktualny cennik.";

  // ---------- galeria, zespół, opinie ----------
  $("gallery").innerHTML = S.gallery.map((s) => `<div class="g"><img src="${s}" alt="" loading="lazy"></div>`).join("");
  $("team").innerHTML = S.team.map((m) => `<div class="member"><div class="avatar">${esc(m.name[0])}</div><div><h3>${esc(m.name)}</h3><p class="role">${esc(m.role)}</p><p>${esc(m.note)}</p></div></div>`).join("");
  $("reviewsEyebrow").textContent = S.rating.value + " ★ · " + S.rating.count + " opinii";
  $("reviews").innerHTML = S.reviews.map((r) => `<figure class="review"><div class="stars">★★★★★</div><blockquote>${esc(r.text)}</blockquote><figcaption>${esc(r.author)}</figcaption></figure>`).join("");

  // ---------- zapis ----------
  const fService = $("fService");
  fService.innerHTML = all.map((x, i) => `<option value="${i}">${esc(x.name)} · ${x.price} zł</option>`).join("");
  const st = { date: null, time: null };
  function slotsFor(dateIso) {
    const d = new Date(dateIso + "T12:00"), h = S.hours[d.getDay()];
    if (!h) return [];
    const dur = all[fService.value].time;
    let from = toMin(h[0]); const to = toMin(h[1]) - dur;
    if (dateIso === iso(new Date())) from = Math.max(from, Math.ceil((nowMin() + 60) / 30) * 30);
    const out = []; for (let m = from; m <= to; m += 30) out.push(toTime(m)); return out;
  }
  function renderDays() {
    const list = []; const d = new Date();
    for (let i = 0; i < 21 && list.length < 7; i++, d.setDate(d.getDate() + 1)) { const k = iso(d); if (slotsFor(k).length) list.push({ k, i, dow: d.getDay(), label: d.getDate() + "." + pad(d.getMonth() + 1) }); }
    if (!list.find((x) => x.k === st.date)) st.date = list[0] && list[0].k;
    $("days").innerHTML = list.map((x) => `<button type="button" class="pill day ${x.k === st.date ? "on" : ""}" data-d="${x.k}" role="radio" aria-checked="${x.k === st.date}"><span>${x.i === 0 ? "Dziś" : x.i === 1 ? "Jutro" : DAYS_SHORT[x.dow]}</span><strong>${x.label}</strong></button>`).join("");
    renderSlots();
  }
  function renderSlots() {
    const list = st.date ? slotsFor(st.date) : [];
    if (!list.includes(st.time)) st.time = null;
    $("slotsInfo").textContent = list.length ? "· wolne: " + list.length : "";
    $("slots").innerHTML = list.map((t) => `<button type="button" class="pill slot ${t === st.time ? "on" : ""}" data-t="${t}" role="radio" aria-checked="${t === st.time}">${t}</button>`).join("");
  }
  $("days").addEventListener("click", (e) => { const b = e.target.closest(".day"); if (!b) return; st.date = b.dataset.d; st.time = null; renderDays(); });
  $("slots").addEventListener("click", (e) => { const b = e.target.closest(".slot"); if (!b) return; st.time = b.dataset.t; renderSlots(); $("formError").textContent = ""; });
  fService.addEventListener("change", renderDays);
  renderDays();

  $("booking").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("fName").value.trim(), phone = $("fPhone").value.trim(), err = $("formError");
    if (!st.date || !st.time) return (err.textContent = "Wybierz dzień i godzinę.");
    if (!name) return (err.textContent = "Podaj imię.");
    if (phone.replace(/\D/g, "").length < 9) return (err.textContent = "Podaj poprawny numer telefonu.");
    err.textContent = "";
    const s = all[fService.value], d = new Date(st.date + "T12:00");
    const dateTxt = DAYS[d.getDay()].toLowerCase() + ", " + d.toLocaleDateString("pl-PL", { day: "numeric", month: "long" });
    const planTxt = !$("planChip").hidden && plan.length ? ` Mój Beauty Plan ze strony: ${plan.map((x) => x.name).join(", ")}.` : "";
    const msg = `Dzień dobry, chciałabym umówić: ${s.name}, ${dateTxt}, godz. ${st.time}.${planTxt} ${name}, tel. ${phone}`;
    $("bookedSummary").textContent = `${s.name} · ${dateTxt}, ${st.time} · ${name}`;
    $("smsBtn").href = "sms:" + S.contacts.phoneRaw + "?body=" + encodeURIComponent(msg);
    if (S.demo) $("bookedNote").textContent = "W wersji docelowej prośba może trafiać prosto na Pani telefon albo e-mail.";
    $("booking").hidden = true; $("booked").hidden = false;
    $("booked").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  });

  // ---------- kontakt ----------
  const c = S.contacts;
  $("address").innerHTML = esc(c.address) + "<small>" + esc(c.city) + "</small>";
  const today = new Date().getDay();
  $("hours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => { const h = S.hours[d]; return `<tr class="${d === today ? "today" : ""}"><td>${DAYS[d]}</td><td>${h ? h[0] + "–" + h[1] : "zamknięte"}</td></tr>`; }).join("");
  $("socials").innerHTML = `<a class="btn btn-ghost" href="${tel}">Zadzwoń: ${esc(c.phone)}</a><a class="btn btn-ghost" href="https://www.instagram.com/${esc(c.instagram)}/" target="_blank" rel="noopener">Instagram</a>`;
  $("map").src = "https://www.google.com/maps?q=" + encodeURIComponent(c.mapsQuery) + "&output=embed";
  $("footer").textContent = "© " + new Date().getFullYear() + " " + S.name + " · " + c.address + ", " + c.city;

  // ---------- animacje ----------
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  document.querySelectorAll(".section h2, .section .eyebrow, .lead, .m-row, .member, .review, .contact > *").forEach((el) => el.classList.add("reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
  else {
    const io = new IntersectionObserver((ens) => ens.forEach((en) => { if (!en.isIntersecting) return; en.target.classList.add("in"); io.unobserve(en.target); }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  }
})();
