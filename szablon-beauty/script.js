/* Szablon beauty: strona z SITE (site.config.js). Cennik, bon podarunkowy, zapis, kontakt. */
(function () {
  const S = SITE;
  const C = S.contacts;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const emph = (s) => esc(s).replace(/\*(.+?)\*/g, "<em>$1</em>");
  const DAYS = ["Niedziela", "Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"];
  const DAYS_SHORT = ["Nd", "Pn", "Wt", "Śr", "Cz", "Pt", "Sb"];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const toTime = (m) => pad(Math.floor(m / 60)) + ":" + pad(m % 60);
  const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
  const all = Object.entries(S.menu).flatMap(([cat, items]) => items.map((it) => ({ ...it, cat })));
  const smooth = reduceMotion ? "auto" : "smooth";

  const hasPhone = !!C.phoneRaw;
  const tel = hasPhone ? "tel:" + C.phoneRaw : "#kontakt";
  const bookHref = S.booksyUrl || "#zapis";

  // ---------- podpowiedź (toast) ----------
  const toast = document.createElement("div");
  toast.className = "toast"; toast.setAttribute("role", "status");
  document.body.appendChild(toast);
  let toastT;
  function say(msg) { toast.textContent = msg; toast.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("show"), 3600); }
  // bez numeru (szablon) przyciski kontaktu nie dzwonią, tylko tłumaczą
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-contact]");
    if (!a || hasPhone) return;
    e.preventDefault();
    say("To demo: na Twojej stronie ten przycisk zadzwoni albo napisze na Twój numer.");
  });

  // ---------- wysyłka zgłoszeń ----------
  // leadEndpoint ustawiony = POST do Cloudflare Pages Function (Telegram). Inaczej SMS / WhatsApp.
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
  function showDone(box, form, { ok, title, summary, msg }) {
    box.innerHTML = ok
      ? `<h3>Dziękujemy ✨</h3><p>${esc(summary)}</p><p>Zgłoszenie dotarło. Odezwiemy się, żeby wszystko potwierdzić.</p>`
      : `<h3>${esc(title)}</h3><p>${esc(summary)}</p><p>Ostatni krok: wyślij gotową wiadomość jednym kliknięciem.</p>${fallbackLinks(msg)}`
        + (S.demo && !S.leadEndpoint ? `<p class="note">W wersji docelowej zgłoszenie może przychodzić prosto do Telegrama, bez dodatkowego kroku.</p>` : "");
    form.hidden = true; box.hidden = false;
    box.scrollIntoView({ behavior: smooth, block: "center" });
  }
  const phoneOk = (p) => p.replace(/\D/g, "").length >= 9;

  // ---------- SEO (tylko strona docelowa) ----------
  if (!S.demo) {
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const ld = {
      "@context": "https://schema.org", "@type": "BeautySalon", name: S.name, telephone: C.phoneRaw, image: S.heroImage,
      address: { "@type": "PostalAddress", streetAddress: C.address, addressLocality: C.city.replace(/^\d{2}-\d{3}\s*/, ""), postalCode: (C.city.match(/\d{2}-\d{3}/) || [""])[0], addressCountry: "PL" },
      priceRange: Math.min(...all.map((x) => x.price)) + "–" + Math.max(...all.map((x) => x.price)) + " zł",
      openingHoursSpecification: Object.entries(S.hours).filter(([, h]) => h).map(([d, h]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: dayNames[d], opens: h[0], closes: h[1] })),
    };
    if (S.rating) ld.aggregateRating = { "@type": "AggregateRating", ratingValue: S.rating.value.replace(",", "."), reviewCount: S.rating.count };
    if (C.instagram) ld.sameAs = ["https://www.instagram.com/" + C.instagram + "/"];
    const tag = document.createElement("script");
    tag.type = "application/ld+json"; tag.textContent = JSON.stringify(ld); document.head.appendChild(tag);
  }

  // ---------- demo: pasek i karta dla właścicielki ----------
  if (S.demo) {
    $("demoBar").hidden = false;
    $("demoBar").textContent = S.demoText;
    const card = document.createElement("aside");
    card.className = "owner-card";
    card.innerHTML = `
      <button class="owner-x" aria-label="Zamknij">✕</button>
      <button type="button" class="owner-head" aria-expanded="false">
        <span class="eyebrow">Dla właścicielki</span>
        <span class="owner-title">Co daje ta strona <span class="chev">▾</span></span>
      </button>
      <div class="owner-body"><ul>${S.ownerPitch.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        <a href="#bon" class="btn btn-small">Sprawdź bon podarunkowy</a></div>`;
    document.body.appendChild(card);
    const head = card.querySelector(".owner-head");
    head.onclick = () => { const o = card.classList.toggle("open"); head.setAttribute("aria-expanded", o); };
    const showCard = () => { if (window.scrollY > $("hero").offsetHeight * 0.9) { card.classList.add("show"); window.removeEventListener("scroll", showCard); } };
    window.addEventListener("scroll", showCard, { passive: true });
    if ("IntersectionObserver" in window) {
      const away = new Set();
      const io = new IntersectionObserver((ens) => { ens.forEach((en) => en.isIntersecting ? away.add(en.target) : away.delete(en.target)); card.classList.toggle("away", away.size > 0); }, { threshold: 0.05 });
      io.observe($("bon")); io.observe($("zapis"));
    }
    card.querySelector(".owner-x").onclick = () => card.remove();
    card.querySelector("a").addEventListener("click", () => card.remove());
  }

  // ---------- nawigacja i hero ----------
  document.title = S.name + " · " + S.tagline.replace(/ · /g, ", ") + " · " + S.city;
  $("logoName").textContent = S.name;
  $("logoTag").textContent = S.tagline;
  $("heroScript").textContent = S.heroScript;
  $("heroTitle").innerHTML = emph(S.heroTitle);
  $("heroText").textContent = S.heroText;
  $("heroImg").src = S.heroImage;
  $("fcValue").textContent = "od " + S.voucher.amounts[0] + " zł";
  $("mbCall").href = tel;
  document.querySelectorAll("[data-book]").forEach((a) => {
    a.href = bookHref;
    if (S.booksyUrl) { a.target = "_blank"; a.rel = "noopener"; }
  });
  if (S.rating) {
    $("rating").hidden = false;
    $("rating").innerHTML = '<span class="stars">★★★★★</span><strong>' + esc(S.rating.value) + "</strong> · " + S.rating.count + " opinii w " + esc(S.rating.source);
  }
  (function status() {
    const d = new Date().getDay(), h = S.hours[d];
    let t = "";
    if (h && nowMin() >= toMin(h[0]) && nowMin() < toMin(h[1])) t = `<span class="dot open"></span>Teraz otwarte · do ${h[1]}`;
    else for (let i = 0; i < 8; i++) { const dd = (d + i) % 7, hh = S.hours[dd]; if (hh && (i > 0 || nowMin() < toMin(hh[0]))) { t = `<span class="dot"></span>Teraz zamknięte · otwieramy ${i === 0 ? "dziś" : i === 1 ? "jutro" : DAYS[dd].toLowerCase()} o ${hh[0]}`; break; } }
    $("status").innerHTML = t;
  })();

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
        <a href="${esc(bookHref)}" class="m-book" data-n="${esc(x.name)}"${S.booksyUrl ? ' target="_blank" rel="noopener"' : ""}>Umów</a>
      </div>`).join("");
  }
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest(".tab"); if (!b) return; cat = b.dataset.c; $("tabs").querySelectorAll(".tab").forEach((t) => t.classList.toggle("on", t === b)); renderMenu(); });
  $("menu").addEventListener("click", (e) => { const a = e.target.closest(".m-book"); if (!a || S.booksyUrl) return; fService.value = all.findIndex((x) => x.name === a.dataset.n); renderDays(); });
  renderMenu();
  if (S.demo) $("priceNote").textContent = "Nazwy i ceny przykładowe. Wpiszę Twój aktualny cennik.";

  // ---------- bon podarunkowy ----------
  const V = S.voucher;
  const bon = { mode: "amount", amount: V.amounts[Math.min(1, V.amounts.length - 1)], service: 0 };
  const validTo = new Date(); validTo.setMonth(validTo.getMonth() + V.validMonths);
  $("bonBadge").textContent = V.badge;
  $("bonHow").textContent = V.howText;
  $("gBrand").textContent = S.name;
  $("gValid").textContent = "ważny do " + validTo.toLocaleDateString("pl-PL");
  $("amounts").innerHTML = V.amounts.map((a) => `<button type="button" class="pill chip" data-a="${a}" role="radio">${a} zł</button>`).join("");
  $("bService").innerHTML = all.map((x, i) => `<option value="${i}">${esc(x.name)} · ${x.price} zł</option>`).join("");
  const bonLabel = () => bon.mode === "amount" ? bon.amount + " zł" : all[bon.service].name + " (" + all[bon.service].price + " zł)";
  function renderBon() {
    document.querySelectorAll(".seg-btn").forEach((b) => { const on = b.dataset.mode === bon.mode; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
    $("amountField").hidden = bon.mode !== "amount";
    $("serviceField").hidden = bon.mode !== "service";
    $("amounts").querySelectorAll(".chip").forEach((c) => { const on = +c.dataset.a === bon.amount; c.classList.toggle("on", on); c.setAttribute("aria-checked", on); });
    const s = all[bon.service];
    $("gValue").textContent = bon.mode === "amount" ? bon.amount + " zł" : s.name;
    $("gSub").textContent = bon.mode === "amount" ? "do wykorzystania na dowolny zabieg" : "zabieg o wartości " + s.price + " zł";
    $("gValue").classList.toggle("long", bon.mode === "service");
    $("gTo").textContent = $("bTo").value.trim() || "…";
    $("gFrom").textContent = $("bFrom").value.trim() || "…";
    $("gWish").textContent = $("bWish").value.trim();
    const g = $("gift"); g.classList.remove("pop"); void g.offsetWidth; g.classList.add("pop");
  }
  document.querySelector(".seg").addEventListener("click", (e) => { const b = e.target.closest(".seg-btn"); if (!b) return; bon.mode = b.dataset.mode; renderBon(); });
  $("amounts").addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (!c) return; bon.amount = +c.dataset.a; renderBon(); });
  $("bService").addEventListener("change", () => { bon.service = +$("bService").value; renderBon(); });
  for (const id of ["bTo", "bFrom", "bWish"]) $(id).addEventListener("input", renderBon);
  renderBon();

  $("bonForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("bName").value.trim(), phone = $("bPhone").value.trim(), err = $("bError");
    const to = $("bTo").value.trim(), from = $("bFrom").value.trim(), wish = $("bWish").value.trim();
    if (!to) return (err.textContent = "Wpisz, dla kogo jest bon.");
    if (!name) return (err.textContent = "Podaj swoje imię.");
    if (!phoneOk(phone)) return (err.textContent = "Podaj poprawny numer telefonu.");
    err.textContent = "";
    const fields = { "Bon": bonLabel(), "Dla": to, "Od": from || "-", "Życzenia": wish || "-" };
    const msg = `Dzień dobry, chcę zamówić bon podarunkowy: ${bonLabel()}, dla: ${to}${from ? ", od: " + from : ""}.${wish ? " Życzenia: " + wish + "." : ""} ${name}, tel. ${phone}`;
    const btn = e.submitter; if (btn) btn.disabled = true;
    const ok = $("bHp").value ? true : await send({ type: "bon", name, phone, fields });
    if (btn) btn.disabled = false;
    showDone($("bonDone"), $("bonForm"), { ok, title: "Bon prawie gotowy 🎁", summary: `${bonLabel()} · dla: ${to}`, msg });
  });

  // ---------- galeria, o mnie, opinie ----------
  $("gallery").innerHTML = S.gallery.map((s) => `<div class="g"><img src="${esc(s)}" alt="" loading="lazy"></div>`).join("");
  const A = S.about;
  $("aboutImg").src = A.image;
  $("aboutName").innerHTML = "Cześć, jestem <em>" + esc(A.name) + "</em>";
  $("aboutRole").textContent = A.role;
  $("aboutText").textContent = A.text;
  $("certs").innerHTML = A.certs.map((c) => `<li>${esc(c)}</li>`).join("");
  if (S.rating) $("reviewsEyebrow").textContent = S.rating.value + " ★ · " + S.rating.count + " opinii";
  $("reviews").innerHTML = S.reviews.map((r) => `<figure class="review"><div class="stars">★★★★★</div><blockquote>${esc(r.text)}</blockquote><figcaption>${esc(r.author)}</figcaption></figure>`).join("");

  // ---------- zapis ----------
  const fService = $("fService");
  if (S.booksyUrl) {
    $("booksyBox").hidden = false; $("formBox").hidden = true;
    $("booksyBtn").href = S.booksyUrl;
  }
  fService.innerHTML = all.map((x, i) => `<option value="${i}">${esc(x.name)} · ${x.price} zł</option>`).join("");
  const st = { date: null, time: null };
  function slotsFor(dateIso) {
    const d = new Date(dateIso + "T12:00"), h = S.hours[d.getDay()];
    if (!h) return [];
    const dur = Math.max(all[fService.value].time, 30);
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

  $("booking").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("fName").value.trim(), phone = $("fPhone").value.trim(), err = $("formError");
    if (!st.date || !st.time) return (err.textContent = "Wybierz dzień i godzinę.");
    if (!name) return (err.textContent = "Podaj imię.");
    if (!phoneOk(phone)) return (err.textContent = "Podaj poprawny numer telefonu.");
    err.textContent = "";
    const s = all[fService.value], d = new Date(st.date + "T12:00");
    const dateTxt = DAYS[d.getDay()].toLowerCase() + ", " + d.toLocaleDateString("pl-PL", { day: "numeric", month: "long" });
    const msg = `Dzień dobry, chciałabym umówić: ${s.name}, ${dateTxt}, godz. ${st.time}. ${name}, tel. ${phone}`;
    const btn = e.submitter; if (btn) btn.disabled = true;
    const ok = $("fHp").value ? true : await send({ type: "zapis", name, phone, fields: { "Zabieg": s.name, "Termin": dateTxt + ", " + st.time } });
    if (btn) btn.disabled = false;
    showDone($("booked"), $("booking"), { ok, title: "Prawie gotowe ✨", summary: `${s.name} · ${dateTxt}, ${st.time} · ${name}`, msg });
  });

  // ---------- kontakt ----------
  $("address").innerHTML = esc(C.address) + "<small>" + esc(C.city) + "</small>";
  const today = new Date().getDay();
  $("hours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((d) => { const h = S.hours[d]; return `<tr class="${d === today ? "today" : ""}"><td>${DAYS[d]}</td><td>${h ? h[0] + "–" + h[1] : "zamknięte"}</td></tr>`; }).join("");
  const soc = [`<a class="btn btn-ghost" data-contact href="${tel}">${hasPhone ? "Zadzwoń: " + esc(C.phone) : "Zadzwoń"}</a>`];
  if (C.whatsapp || !hasPhone) soc.push(`<a class="btn btn-ghost" data-contact target="_blank" rel="noopener" href="${C.whatsapp ? "https://wa.me/" + esc(C.whatsapp) : "#"}">WhatsApp</a>`);
  if (C.instagram) soc.push(`<a class="btn btn-ghost" href="https://www.instagram.com/${esc(C.instagram)}/" target="_blank" rel="noopener">Instagram</a>`);
  $("socials").innerHTML = soc.join("");
  // mapa Google ładuje się dopiero po kliknięciu (bez ciasteczek Google na starcie)
  $("mapBtn").addEventListener("click", () => {
    $("mapBox").innerHTML = `<iframe class="map" title="Mapa dojazdu" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(C.mapsQuery)}&output=embed"></iframe>`;
  });
  $("footer").textContent = "© " + new Date().getFullYear() + " " + S.name + " · " + C.address + ", " + C.city;

  // ---------- animacje ----------
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  document.querySelectorAll(".section h2, .section .eyebrow, .lead, .m-row, .review, .about > *, .contact > *").forEach((el) => el.classList.add("reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
  else {
    const io = new IntersectionObserver((ens) => ens.forEach((en) => { if (!en.isIntersecting) return; en.target.classList.add("in"); io.unobserve(en.target); }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  }
})();
