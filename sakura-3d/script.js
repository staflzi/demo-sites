"use strict";

// =====================================================================
// Общее
// =====================================================================

const root = document.documentElement;
// Пользователь просил меньше анимации в настройках системы — уважаем это
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Мышь (а не палец): только для неё свой курсор, наклон карточек и «магниты»
const finePointer = window.matchMedia("(pointer: fine)").matches;

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const random = (min, max) => min + Math.random() * (max - min);

// localStorage может быть недоступен (приватный режим) — тогда просто не запоминаем
const storage = {
  get(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, value); } catch { /* не страшно */ }
  },
};

// Один общий цикл анимации на всё: лепестки, курсор, бегущие строки
const tickers = [];
if (!reduceMotion) {
  const loop = () => {
    tickers.forEach(tick => tick());
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// Элементы, к которым обращаемся много раз
const hero = $(".hero");
const progress = $(".progress");
const toTop = $(".to-top");
const curtain = $(".curtain");
const pages = $$(".page");


// =====================================================================
// Плавающее меню — копия главного (до навешивания обработчиков на ссылки)
// =====================================================================

const floatNav = $("#home nav").cloneNode(true);
floatNav.classList.add("float-nav");
floatNav.setAttribute("aria-label", "Быстрое меню");
document.body.append(floatNav);


// =====================================================================
// Страницы: #home, #about, #groups, #prices, #faq — со шторкой между ними
// =====================================================================

let currentPage = null;

function pageFromHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  const target = id ? document.getElementById(id) : null;
  const page = target ? target.closest(".page") : null;
  return {
    page: page || $("#home"),
    // якорь внутри страницы (например, #quiz) — к нему прокрутим после смены
    section: target && page && target !== page ? target : null,
  };
}

function highlightNav(id) {
  $$("nav a").forEach(link => {
    link.classList.toggle("on", link.getAttribute("href") === "#" + id);
  });
}

function swapTo(page, section) {
  pages.forEach(p => { p.hidden = p !== page; });
  currentPage = page;
  highlightNav(page.id);

  if (section) {
    section.scrollIntoView({ behavior: "instant", block: "start" });
  } else {
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  onScroll();
}

function route(animate) {
  // #signup — ссылка, сразу открывающая форму записи
  if (location.hash === "#signup") {
    if (!currentPage) swapTo($("#home"), null);
    openModal("");
    return;
  }

  const { page, section } = pageFromHash();

  if (page === currentPage) {
    // та же страница: к якорю браузер прокрутит сам
    highlightNav(page.id);
    return;
  }

  if (!animate || reduceMotion || !currentPage) {
    swapTo(page, section);
    return;
  }

  $("span", curtain).textContent = page.dataset.kanji || "桜";
  curtain.classList.remove("out");
  curtain.classList.add("in");

  setTimeout(() => {
    swapTo(page, section);
    curtain.classList.remove("in");
    curtain.classList.add("out");
    setTimeout(() => curtain.classList.remove("out"), 650);
  }, 520);
}

window.addEventListener("hashchange", () => route(true));


// =====================================================================
// Алерты: разделы, которых ещё нет (href="#")
// =====================================================================

document.addEventListener("click", event => {
  const link = event.target.closest('a[href="#"]');
  if (!link) return;
  event.preventDefault();
  alert(`Раздел «${link.textContent.trim()}» скоро появится`);
});


// =====================================================================
// Первый экран: заголовок по буквам и приветствие по времени суток
// =====================================================================

const heroTitle = $(".hero h1");
const titleText = heroTitle.textContent;

heroTitle.setAttribute("aria-label", titleText);
heroTitle.innerHTML = [...titleText]
  .map((char, i) => `<span class="char" style="--d:${(i * 0.07).toFixed(2)}s" aria-hidden="true">${char === " " ? "&nbsp;" : char}</span>`)
  .join("");

const greeting = $(".greeting");
const hour = new Date().getHours();
const [greetJp, greetRu] =
  hour >= 5 && hour < 11 ? ["おはよう", "доброе утро"] :
  hour >= 11 && hour < 17 ? ["こんにちは", "добрый день"] :
  hour >= 17 && hour < 23 ? ["こんばんは", "добрый вечер"] :
  ["おやすみ", "доброй ночи"];

greeting.innerHTML = `<span class="kanji" lang="ja">${greetJp}</span> · ${greetRu}`;


// =====================================================================
// Текст, разбитый на части: «почему» по словам, хайку по иероглифам
// =====================================================================

const whyText = $(".why p");
whyText.innerHTML = whyText.textContent.trim().split(/\s+/)
  .map(word => `<span class="word">${word}</span>`)
  .join(" ");
const whyWords = $$(".word", whyText);

const haikuJp = $(".haiku-jp");
let haikuIndex = 0;
haikuJp.innerHTML = haikuJp.innerHTML.split(/<br\s*\/?>/i)
  .map(line => [...line.trim()].map(char => `<span class="hchar" style="--d:${haikuIndex++}">${char}</span>`).join(""))
  .join("<br>");


// =====================================================================
// Появление блоков при прокрутке и счётчики
// =====================================================================

const revealTargets = $$(
  ".eyebrow, .formats h2, .format-card, .stat, .section-title, .section-lead, .path-step, " +
  ".quiz-score, .quiz-keys, .quiz-card, .why h2, .haiku, #groups .intro > *, .course, .page-head, " +
  ".price-card, .prices-help, .faq-item, .contacts, .value, .back, .footer-cta > *, .footer-grid > *"
);

function initObservers() {
  if (reduceMotion || !("IntersectionObserver" in window)) {
    $$(".haiku").forEach(el => el.classList.add("visible"));
    return;
  }

  revealTargets.forEach(el => {
    el.classList.add("reveal");
    // соседние элементы появляются по очереди, а не все разом
    const index = [...el.parentElement.children].indexOf(el);
    el.style.setProperty("--i", Math.min(index, 6));
  });

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  revealTargets.forEach(el => revealObserver.observe(el));

  // счётчики «бегут» от нуля, когда цифры видны
  const countObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      countObserver.unobserve(entry.target);
      countUp(entry.target);
    });
  }, { threshold: 0.6 });

  $$("[data-count]").forEach(el => {
    el.textContent = "0";
    countObserver.observe(el);
  });
}

function countUp(el) {
  const end = Number(el.dataset.count);
  const duration = 1600;
  const start = performance.now();

  const step = now => {
    const t = clamp((now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(end * eased);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}


// =====================================================================
// Заставка: показывается один раз за сессию, клик — пропустить
// =====================================================================

function startIntro() {
  document.body.classList.add("loaded");
  initObservers();
}

const preloader = $(".preloader");

if (root.classList.contains("has-intro")) {
  try { sessionStorage.setItem("sakura-intro", "1"); } catch { /* не страшно */ }

  const finish = () => {
    if (preloader.classList.contains("done")) return;
    preloader.classList.add("done");
    startIntro();
    setTimeout(() => preloader.remove(), 1000);
  };

  setTimeout(finish, 1900);
  preloader.addEventListener("click", finish);
} else {
  preloader.remove();
  startIntro();
}


// =====================================================================
// Прокрутка: полоска, кнопки, плавающее меню, параллакс, «скраб»-эффекты
// =====================================================================

const pathList = $(".path-list");
const pathSteps = $$(".path-step");
const whySection = $(".why");

// 0 — блок только показался снизу, 1 — полностью ушёл вверх
function sectionProgress(el) {
  const rect = el.getBoundingClientRect();
  return clamp((window.innerHeight - rect.top) / (window.innerHeight + rect.height));
}

function onScroll() {
  const y = window.scrollY;
  const max = root.scrollHeight - window.innerHeight;

  // на коротких страницах листать почти нечего — полоску не показываем
  progress.style.transform = `scaleX(${max > 200 ? y / max : 0})`;
  toTop.classList.toggle("show", y > 600);
  floatNav.classList.toggle("show", y > 220);

  if (!currentPage || currentPage.id !== "home") return;

  if (!reduceMotion && y < 1600) {
    hero.style.setProperty("--sy", y.toFixed(1));
  }

  // линия «пути ученика» дорисовывается, шаги загораются по очереди
  const line = reduceMotion ? 1 : clamp((sectionProgress(pathList) - 0.25) / 0.3);
  pathList.style.setProperty("--line", line.toFixed(3));
  pathSteps.forEach((step, i) => {
    step.classList.toggle("lit", line > 0 && line >= i / (pathSteps.length - 1) - 0.02);
  });

  // «почему»: фото отъезжает, слова загораются
  const whyProgress = reduceMotion ? 1 : sectionProgress(whySection);
  whySection.style.setProperty("--p", whyProgress.toFixed(3));
  const litCount = Math.round(clamp((whyProgress - 0.12) / 0.38) * whyWords.length);
  whyWords.forEach((word, i) => word.classList.toggle("lit", i < litCount));
}

let scrollQueued = false;
window.addEventListener("scroll", () => {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(() => {
    scrollQueued = false;
    onScroll();
  });
}, { passive: true });
window.addEventListener("resize", onScroll);

toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));


// =====================================================================
// Бегущие строки ускоряются, когда листаешь
// =====================================================================

if (!reduceMotion && "getAnimations" in Element.prototype) {
  const tracks = $$(".marquee-track");
  let lastY = window.scrollY;
  let speed = 0;

  tickers.push(() => {
    const delta = Math.abs(window.scrollY - lastY);
    lastY = window.scrollY;
    speed += (Math.min(delta, 80) - speed) * 0.08;
    const rate = 1 + speed * 0.12;

    tracks.forEach(track => {
      track.getAnimations().forEach(animation => {
        if (Math.abs(animation.playbackRate - rate) > 0.05) animation.updatePlaybackRate(rate);
      });
    });
  });
}


// =====================================================================
// Ветки на первом экране следуют за мышью
// =====================================================================

if (!reduceMotion) {
  hero.addEventListener("mousemove", event => {
    const rect = hero.getBoundingClientRect();
    hero.style.setProperty("--mx", ((event.clientX - rect.left) / rect.width - 0.5).toFixed(3));
    hero.style.setProperty("--my", ((event.clientY - rect.top) / rect.height - 0.5).toFixed(3));
  });

  hero.addEventListener("mouseleave", () => {
    hero.style.setProperty("--mx", 0);
    hero.style.setProperty("--my", 0);
  });
}


// =====================================================================
// 3D-наклон карточек и кнопки-«магниты»
// =====================================================================

if (finePointer && !reduceMotion) {
  $$("[data-tilt]").forEach(card => {
    card.addEventListener("pointermove", event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.setProperty("--ry", `${((x - 0.5) * 14).toFixed(2)}deg`);
      card.style.setProperty("--rx", `${((0.5 - y) * 10).toFixed(2)}deg`);
      card.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
      card.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
    });
  });

  $$("[data-magnetic]").forEach(el => {
    el.addEventListener("pointermove", event => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--tx", `${((event.clientX - rect.left - rect.width / 2) * 0.3).toFixed(1)}px`);
      el.style.setProperty("--ty", `${((event.clientY - rect.top - rect.height / 2) * 0.4).toFixed(1)}px`);
    });

    el.addEventListener("pointerleave", () => {
      el.style.setProperty("--tx", "0px");
      el.style.setProperty("--ty", "0px");
    });
  });
}


// =====================================================================
// Свой курсор: точка и кольцо, которое догоняет её с задержкой
// =====================================================================

if (finePointer && !reduceMotion) {
  root.classList.add("custom-cursor");

  const dot = $(".cursor");
  const ring = $(".cursor-ring");
  const mouse = { x: -100, y: -100 };
  const ringPos = { x: -100, y: -100 };

  window.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") return;
    mouse.x = event.clientX;
    mouse.y = event.clientY;
    dot.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;
    root.classList.add("cursor-on");

    const target = event.target instanceof Element ? event.target : null;
    ring.classList.toggle("hover", Boolean(target && target.closest("a, button, summary, label, [data-tilt]")));
    root.classList.toggle("cursor-text", Boolean(target && target.closest("input, textarea")));
  }, { passive: true });

  root.addEventListener("mouseleave", () => root.classList.remove("cursor-on"));
  window.addEventListener("pointerdown", () => ring.classList.add("down"));
  window.addEventListener("pointerup", () => ring.classList.remove("down"));

  tickers.push(() => {
    ringPos.x += (mouse.x - ringPos.x) * 0.18;
    ringPos.y += (mouse.y - ringPos.y) * 0.18;
    ring.style.transform = `translate3d(${ringPos.x.toFixed(1)}px, ${ringPos.y.toFixed(1)}px, 0)`;
  });
}


// =====================================================================
// Лепестки: падают, разлетаются от мыши, взрываются фонтаном при клике
// =====================================================================

// burst(x, y, сколько) — фонтан лепестков; без анимации ничего не делает
let burst = () => {};

if (!reduceMotion) {
  const canvas = document.createElement("canvas");
  canvas.className = "petals";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;

  const resize = () => {
    const ratio = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  const mouse = { x: -9999, y: -9999, vx: 0, vy: 0 };
  window.addEventListener("pointermove", event => {
    if (mouse.x > -1000) {
      mouse.vx = event.clientX - mouse.x;
      mouse.vy = event.clientY - mouse.y;
    }
    mouse.x = event.clientX;
    mouse.y = event.clientY;
  }, { passive: true });

  const makePetal = onScreen => {
    const baseVx = random(0.3, 0.9);
    const baseVy = random(0.5, 1.3);
    return {
      // ветер дует вправо, поэтому новые лепестки появляются и левее экрана
      x: onScreen ? random(0, width) : random(-width * 0.3, width),
      y: onScreen ? random(0, height) : random(-60, -20),
      size: random(9, 18),
      baseVx,
      baseVy,
      vx: baseVx,
      vy: baseVy,
      angle: random(0, Math.PI * 2),
      spin: random(-0.03, 0.03),
      flip: random(0, Math.PI * 2),
      flipSpeed: random(0.02, 0.05),
      opacity: random(0.55, 0.95),
      life: 0, // 0 — живёт вечно, >0 — лепесток из фонтана, тает
    };
  };

  // в 3D-версии фоновые лепестки летают в сцене (scene.js), здесь — только фонтаны по клику
  const petals = Array.from({ length: window.THREE ? 0 : width < 640 ? 14 : 28 }, () => makePetal(true));
  const MAX_PETALS = 170;

  burst = (x, y, count = 14) => {
    for (let i = 0; i < count && petals.length < MAX_PETALS; i++) {
      const angle = random(0, Math.PI * 2);
      const power = random(2, 7);
      const petal = makePetal(true);
      petal.x = x;
      petal.y = y;
      petal.vx = Math.cos(angle) * power;
      petal.vy = Math.sin(angle) * power - 2.5;
      petal.spin = random(-0.15, 0.15);
      petal.life = random(80, 140);
      petals.push(petal);
    }
  };

  // клик в любом месте (кроме полей формы) — маленький фонтан; в 3D вместо него порыв ветра в сцене
  window.addEventListener("pointerdown", event => {
    if (root.classList.contains("webgl")) return;
    if (event.target instanceof Element && event.target.closest("input, textarea, select")) return;
    burst(event.clientX, event.clientY, 9);
  });

  // Лепесток сакуры: капля с выемкой на кончике
  const drawPetal = (p, alpha) => {
    const s = p.size;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    // сжатие по одной оси имитирует переворот лепестка в воздухе
    ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(p.flip)));
    ctx.globalAlpha = alpha;

    const gradient = ctx.createLinearGradient(0, s / 2, 0, -s / 2);
    gradient.addColorStop(0, "#fde4ea");
    gradient.addColorStop(1, "#ee9fb0");
    ctx.fillStyle = gradient;

    ctx.beginPath();
    ctx.moveTo(0, s / 2);
    ctx.bezierCurveTo(s * 0.6, s * 0.2, s * 0.5, -s * 0.4, s * 0.15, -s * 0.5);
    ctx.lineTo(0, -s * 0.36);
    ctx.lineTo(-s * 0.15, -s * 0.5);
    ctx.bezierCurveTo(-s * 0.5, -s * 0.4, -s * 0.6, s * 0.2, 0, s / 2);
    ctx.fill();
    ctx.restore();
  };

  let time = 0;
  const REPEL_RADIUS = 130;

  tickers.push(() => {
    time += 0.01;
    ctx.clearRect(0, 0, width, height);

    // ночью лепестки светятся
    const night = root.dataset.theme === "night";
    ctx.shadowBlur = night ? 10 : 0;
    ctx.shadowColor = "rgba(255, 170, 195, 0.9)";

    // лёгкий «ветер», который то усиливается, то стихает
    const wind = Math.sin(time) * 0.6;
    mouse.vx *= 0.9;
    mouse.vy *= 0.9;

    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];

      // скорость плавно возвращается к обычному падению
      p.vx += (p.baseVx + wind - p.vx) * 0.02;
      p.vy += (p.baseVy - p.vy) * 0.02;

      // мышь расталкивает лепестки и увлекает их за собой
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist2 = dx * dx + dy * dy;
      if (dist2 < REPEL_RADIUS * REPEL_RADIUS) {
        const dist = Math.sqrt(dist2) || 1;
        const force = 1 - dist / REPEL_RADIUS;
        p.vx += (dx / dist) * force * 0.9 + mouse.vx * force * 0.08;
        p.vy += (dy / dist) * force * 0.9 + mouse.vy * force * 0.08;
        p.spin += force * 0.004 * Math.sign(mouse.vx || 1);
      }

      p.x += p.vx;
      p.y += p.vy;
      p.angle += p.spin;
      p.flip += p.flipSpeed;
      p.spin *= 0.995;

      let alpha = p.opacity;
      if (p.life > 0) {
        p.life -= 1;
        alpha *= Math.min(1, p.life / 40);
        if (p.life <= 0) {
          petals.splice(i, 1);
          continue;
        }
      }

      const outside = p.y > height + 30 || p.x > width + 40 || p.x < -width * 0.35 || p.y < -200;
      if (outside) {
        if (p.life > 0) petals.splice(i, 1);
        else petals[i] = makePetal(false);
        continue;
      }

      drawPetal(p, alpha);
    }
  });
}


// =====================================================================
// Мини-урок: угадай хирагану
// =====================================================================

// [знак, ромадзи, по-русски (система Поливанова)]
const KANA = [
  ["あ", "a", "а"], ["い", "i", "и"], ["う", "u", "у"], ["え", "e", "э"], ["お", "o", "о"],
  ["か", "ka", "ка"], ["き", "ki", "ки"], ["く", "ku", "ку"], ["け", "ke", "кэ"], ["こ", "ko", "ко"],
  ["さ", "sa", "са"], ["し", "shi", "си"], ["す", "su", "су"], ["せ", "se", "сэ"], ["そ", "so", "со"],
  ["た", "ta", "та"], ["ち", "chi", "ти"], ["つ", "tsu", "цу"], ["て", "te", "тэ"], ["と", "to", "то"],
  ["な", "na", "на"], ["に", "ni", "ни"], ["ぬ", "nu", "ну"], ["ね", "ne", "нэ"], ["の", "no", "но"],
  ["は", "ha", "ха"], ["ひ", "hi", "хи"], ["ふ", "fu", "фу"], ["へ", "he", "хэ"], ["ほ", "ho", "хо"],
  ["ま", "ma", "ма"], ["み", "mi", "ми"], ["む", "mu", "му"], ["め", "me", "мэ"], ["も", "mo", "мо"],
  ["や", "ya", "я"], ["ゆ", "yu", "ю"], ["よ", "yo", "ё"],
  ["ら", "ra", "ра"], ["り", "ri", "ри"], ["る", "ru", "ру"], ["れ", "re", "рэ"], ["ろ", "ro", "ро"],
  ["わ", "wa", "ва"], ["を", "wo", "о"], ["ん", "n", "н"],
];

const PRAISE = [
  ["すごい!", "круто!"],
  ["いいね!", "отлично!"],
  ["正解!", "верно!"],
  ["よくできました!", "молодец!"],
];

const quiz = $(".quiz");
const quizChar = $(".quiz-char");
const quizOptions = $(".quiz-options");
const quizFeedback = $(".quiz-feedback");
const scoreEl = $("[data-score]");
const streakEl = $("[data-streak]");
const bestEl = $("[data-best]");

let quizScore = 0;
let quizStreak = 0;
let quizBest = Number(storage.get("sakura-best")) || 0;
let quizCurrent = null;
let quizLocked = false;

bestEl.textContent = quizBest;

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function setStat(el, value) {
  if (el.textContent === String(value)) return;
  el.textContent = value;
  el.classList.remove("bump");
  void el.offsetWidth; // перезапуск анимации
  el.classList.add("bump");
}

function nextQuestion() {
  let pick;
  do {
    pick = KANA[Math.floor(Math.random() * KANA.length)];
  } while (pick === quizCurrent);
  quizCurrent = pick;

  // варианты с разным чтением: お и を оба читаются «о» и не должны попасться вместе
  const distractors = [];
  for (const kana of shuffle(KANA.filter(k => k !== pick))) {
    if ([pick, ...distractors].some(k => k[2] === kana[2])) continue;
    distractors.push(kana);
    if (distractors.length === 3) break;
  }
  const options = shuffle([pick, ...distractors]);

  quizChar.textContent = pick[0];
  quizChar.classList.remove("pop");
  void quizChar.offsetWidth;
  quizChar.classList.add("pop");

  quizOptions.innerHTML = options
    .map((kana, i) => `<button class="quiz-option" type="button" data-kana="${KANA.indexOf(kana)}"><kbd>${i + 1}</kbd>${kana[2]}<small>${kana[1]}</small></button>`)
    .join("");

  quizFeedback.textContent = "";
  quizLocked = false;
}

function answer(button) {
  if (quizLocked || !button) return;
  quizLocked = true;

  const buttons = $$(".quiz-option", quizOptions);
  buttons.forEach(b => { b.disabled = true; });

  if (KANA[Number(button.dataset.kana)] === quizCurrent) {
    button.classList.add("correct");
    quizScore += 1;
    quizStreak += 1;
    if (quizStreak > quizBest) {
      quizBest = quizStreak;
      storage.set("sakura-best", quizBest);
    }

    const [jp, ru] = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    quizFeedback.innerHTML = `<span class="kanji" lang="ja">${jp}</span> ${ru}`;

    const rect = button.getBoundingClientRect();
    burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
    setTimeout(nextQuestion, 900);
  } else {
    button.classList.add("wrong");
    buttons.find(b => KANA[Number(b.dataset.kana)] === quizCurrent).classList.add("correct");
    quizStreak = 0;
    quizFeedback.textContent = `Это «${quizCurrent[2]}» (${quizCurrent[1]}). Ничего, попробуйте ещё!`;
    setTimeout(nextQuestion, 1700);
  }

  setStat(scoreEl, quizScore);
  setStat(streakEl, quizStreak);
  setStat(bestEl, quizBest);
}

quizOptions.addEventListener("click", event => answer(event.target.closest(".quiz-option")));

// клавиши 1–4, когда мини-урок на экране
document.addEventListener("keydown", event => {
  if (!/^[1-4]$/.test(event.key) || isModalOpen()) return;
  if (event.target instanceof Element && event.target.closest("input, textarea, select")) return;
  if (currentPage !== quiz.closest(".page")) return;

  const rect = quiz.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > window.innerHeight) return;

  answer($$(".quiz-option", quizOptions)[Number(event.key) - 1]);
});

nextQuestion();


// =====================================================================
// Форма записи во всплывающем окне
// =====================================================================

const modal = $("#signup");
const modalBox = $(".modal-box", modal);
const form = $("form", modal);
const formView = $(".modal-form-view", modal);
const successView = $(".modal-success", modal);
let focusBeforeModal = null;

function isModalOpen() {
  return !modal.hidden;
}

function openModal(format) {
  focusBeforeModal = document.activeElement;
  formView.hidden = false;
  successView.hidden = true;

  // формат, с кнопки которого пришли, уже выбран
  if (format) {
    const option = [...form.elements.format.options].find(o => o.value === format);
    if (option) form.elements.format.value = format;
  }

  modal.classList.remove("closing");
  modal.hidden = false;
  root.classList.add("modal-open");
  setTimeout(() => form.elements.name.focus(), 60);
}

function closeModal() {
  if (modal.hidden || modal.classList.contains("closing")) return;
  modal.classList.add("closing");

  setTimeout(() => {
    modal.hidden = true;
    modal.classList.remove("closing");
    root.classList.remove("modal-open");
    if (location.hash === "#signup") history.replaceState(null, "", location.pathname + location.search);
    if (focusBeforeModal) focusBeforeModal.focus();
  }, reduceMotion ? 0 : 280);
}

document.addEventListener("click", event => {
  const trigger = event.target.closest("[data-signup]");
  if (trigger) {
    openModal(trigger.dataset.signup);
    return;
  }
  if (event.target.closest("[data-close]")) closeModal();
});

document.addEventListener("keydown", event => {
  if (!isModalOpen()) return;

  if (event.key === "Escape") {
    closeModal();
    return;
  }

  // Tab не выпускает фокус из окна
  if (event.key === "Tab") {
    const focusable = $$("button, input, select, textarea, a[href]", modalBox)
      .filter(el => !el.closest("[hidden]") && !el.disabled);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

form.addEventListener("input", event => {
  const field = event.target.closest(".field");
  if (field) field.classList.remove("invalid");
});

form.addEventListener("submit", event => {
  event.preventDefault();

  const name = form.elements.name.value.trim();
  const contact = form.elements.contact.value.trim();
  const checks = [
    [form.elements.name, name.length >= 2],
    [form.elements.contact, contact.length >= 5],
  ];

  checks.forEach(([input, valid]) => {
    const field = input.closest(".field");
    field.classList.remove("invalid");
    if (!valid) {
      void field.offsetWidth; // чтобы «тряска» повторялась при каждой попытке
      field.classList.add("invalid");
    }
  });

  const firstInvalid = checks.find(([, valid]) => !valid);
  if (firstInvalid) {
    firstInvalid[0].focus();
    return;
  }

  // Сервера у сайта нет — собираем письмо с заявкой, его отправит почта посетителя
  const format = form.elements.format.value;
  const comment = form.elements.comment.value.trim();
  const body = [
    `Имя: ${name}`,
    `Контакт: ${contact}`,
    `Формат: ${format}`,
    comment ? `Комментарий: ${comment}` : "",
  ].filter(Boolean).join("\n");

  $("[data-mailto]", modal).href =
    `mailto:sakura.lab@gmail.com?subject=${encodeURIComponent("Заявка на занятие — " + format)}&body=${encodeURIComponent(body)}`;
  $("[data-name]", modal).textContent = name;

  formView.hidden = true;
  successView.hidden = false;
  $("[data-mailto]", modal).focus();

  const rect = modalBox.getBoundingClientRect();
  burst(rect.left + rect.width / 2, rect.top + 90, 40);
  form.reset();
});


// =====================================================================
// Ночная сакура: смена темы круговой волной от кнопки
// =====================================================================

const themeToggle = $(".theme-toggle");
const themeColorMeta = $('meta[name="theme-color"]');

function applyTheme(night) {
  if (night) root.dataset.theme = "night";
  else delete root.dataset.theme;

  themeToggle.setAttribute("aria-pressed", String(night));
  themeToggle.setAttribute("aria-label", night ? "Дневная сакура" : "Ночная сакура");
  themeToggle.title = night ? "Дневная сакура" : "Ночная сакура";
  themeColorMeta.content = night ? "#140c11" : "#cdb7b7";
}

applyTheme(root.dataset.theme === "night");

themeToggle.addEventListener("click", () => {
  const night = root.dataset.theme !== "night";
  storage.set("sakura-theme", night ? "night" : "day");

  if (!document.startViewTransition || reduceMotion) {
    applyTheme(night);
    return;
  }

  const rect = themeToggle.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  const transition = document.startViewTransition(() => applyTheme(night));
  transition.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 750, easing: "cubic-bezier(0.7, 0, 0.3, 1)", pseudoElement: "::view-transition-new(root)" }
    );
  });
});


// =====================================================================
// Мелочи
// =====================================================================

$("[data-year]").textContent = new Date().getFullYear();

// Стартуем с той страницы, что указана в адресе
route(false);
