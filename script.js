const $ = (id) => document.getElementById(id);
const button = $("flipBton"), coin = $("coin"), resultText = $("resultText"), shadow = $("shadow");
let isFlipping = false, rotation = 0;
const stats = { H: 0, T: 0, streak: 0, last: null, history: [] };
const translations = {
  id: {
    language: "Bahasa", back: "Kembali ke portofolio", title: "Selamat datang di Head n Tail",
    hint: "Klik tombol atau tekan", space: "Spasi", flip: "Lempar koin",
    result: "Hasil", spinning: "Berputar…", H: "Kepala", T: "Ekor",
    streak: "Beruntun", reset: "Atur ulang"
  },
  en: {
    language: "Language", back: "Back to portfolio", title: "Welcome to Head n Tail",
    hint: "Click the button or press", space: "Space", flip: "Flip it",
    result: "You got", spinning: "Spinning…", H: "Heads", T: "Tails",
    streak: "Streak", reset: "Reset"
  }
};
let language = "id", outcome = null, titleTimer;
try {
  if (localStorage.getItem("hnt-language") === "en") language = "en";
  Object.assign(stats, JSON.parse(localStorage.getItem("hnt-stats")));
} catch { /* Tetap bisa bermain tanpa penyimpanan browser. */ }

// A link can override the language for this visit without changing the saved preference.
const linkedLanguage = new URLSearchParams(location.search).get("lang");
if (linkedLanguage === "id" || linkedLanguage === "en") language = linkedLanguage;

const languages = document.querySelector(".languages");
function applyLanguage(lang, animate = false) {
  language = lang;
  const words = translations[lang];
  document.documentElement.lang = lang;
  const portfolio = new URL($("portfolioLink").href);
  portfolio.searchParams.set("lang", lang);
  $("portfolioLink").href = portfolio.href;
  languages.setAttribute("aria-label", words.language);
  languages.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.lang === lang));
  document.querySelectorAll("[data-key]").forEach(el => el.textContent = words[el.dataset.key]);
  document.querySelector(".front img").alt = words.H;
  document.querySelector(".back img").alt = words.T;
  resultText.textContent = isFlipping ? words.spinning : words[outcome] || "-";
  renderHistory();

  clearTimeout(titleTimer);
  let i = animate ? 0 : words.title.length;
  function type() {
    $("typed").textContent = words.title.slice(0, i++);
    if (i <= words.title.length) titleTimer = setTimeout(type, 70);
  }
  type();
}
languages.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
  applyLanguage(b.lang);
  const url = new URL(location.href);
  if (url.searchParams.has("lang")) {
    url.searchParams.set("lang", b.lang);
    history.replaceState(history.state, "", url);
  }
  try { localStorage.setItem("hnt-language", b.lang); } catch {}
}));

/* ---------- Latar partikel ---------- */
const bg = $("bg"), ctx = bg.getContext("2d");
let dots = [];
function resize() {
  bg.width = confettiCv.width = innerWidth; bg.height = confettiCv.height = innerHeight;
  dots = Array.from({ length: Math.min(90, innerWidth / 14) }, () => ({
    x: Math.random() * bg.width, y: Math.random() * bg.height,
    vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4, r: Math.random() * 1.8 + .4
  }));
}
function drawBg() {
  ctx.clearRect(0, 0, bg.width, bg.height);
  dots.forEach((d, a) => {
    d.x = (d.x + d.vx + bg.width) % bg.width; d.y = (d.y + d.vy + bg.height) % bg.height;
    ctx.fillStyle = "rgba(160,170,255,.6)"; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill();
    for (let b = a + 1; b < dots.length; b++) {
      const e = dots[b], dist = Math.hypot(d.x - e.x, d.y - e.y);
      if (dist < 110) { ctx.strokeStyle = `rgba(124,92,255,${.15 * (1 - dist / 110)})`; ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(e.x, e.y); ctx.stroke(); }
    }
  });
  requestAnimationFrame(drawBg);
}

/* ---------- Confetti ---------- */
const confettiCv = $("confetti"), cctx = confettiCv.getContext("2d");
let pieces = [];
function confetti() {
  const r = coin.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const colors = ["#7c5cff", "#00d4ff", "#ffc94d", "#ff5c8a", "#ffffff"];
  for (let k = 0; k < 120; k++) pieces.push({
    x: cx, y: cy, vx: (Math.random() - .5) * 14, vy: Math.random() * -14 - 3,
    s: Math.random() * 6 + 4, rot: Math.random() * 6, vr: (Math.random() - .5) * .3,
    c: colors[k % colors.length], life: 120
  });
}
function drawConfetti() {
  cctx.clearRect(0, 0, confettiCv.width, confettiCv.height);
  pieces = pieces.filter(p => p.life-- > 0);
  pieces.forEach(p => {
    p.vy += .35; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
    cctx.save(); cctx.translate(p.x, p.y); cctx.rotate(p.rot);
    cctx.globalAlpha = Math.min(1, p.life / 40); cctx.fillStyle = p.c;
    cctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cctx.restore();
  });
  requestAnimationFrame(drawConfetti);
}

/* ---------- Flip koin ---------- */
function flipCoin() {
  if (isFlipping) return;
  isFlipping = true; button.disabled = true;
  resultText.textContent = translations[language].spinning; resultText.classList.remove("pop");

  const isHeads = Math.random() < 0.5;
  const start = rotation;
  const base = Math.ceil((start + 360 * 10) / 360) * 360;   // minimal 10 putaran
  rotation = base + (isHeads ? 0 : 180);
  const duration = 3000;

  coin.animate([
    { transform: `translateY(0) rotateX(${start}deg) scale(1)` },
    { transform: `translateY(-60px) rotateX(${(start + rotation) / 2}deg) scale(1.1)`, offset: .45 },
    { transform: `translateY(0) rotateX(${rotation}deg) scale(1)` }
  ], { duration, easing: "cubic-bezier(.3,.7,.4,1)", fill: "forwards" });
  shadow.animate([
    { transform: "translateX(-50%) scale(1)", opacity: 1 },
    { transform: "translateX(-50%) scale(.7)", opacity: .3, offset: .45 },
    { transform: "translateX(-50%) scale(1)", opacity: 1 }
  ], { duration, easing: "cubic-bezier(.3,.7,.4,1)" });

  setTimeout(() => {
    const r = isHeads ? "H" : "T";
    stats[r]++;
    stats.streak = stats.last === r ? stats.streak + 1 : 1;
    stats.last = r;
    stats.history = [r, ...stats.history].slice(0, 15);
    try { localStorage.setItem("hnt-stats", JSON.stringify(stats)); } catch {}

    outcome = r;
    resultText.textContent = translations[language][r];
    void resultText.offsetWidth; resultText.classList.add("pop");
    coin.classList.remove("glow"); void coin.offsetWidth; coin.classList.add("glow");
    confetti(); render(true);
    isFlipping = false; button.disabled = false;
  }, duration);
}

/* ---------- Statistik ---------- */
function countUp(el, to) {
  const from = +el.textContent, t0 = performance.now();
  (function step(t) {
    const p = Math.min(1, (t - t0) / 400);
    el.textContent = Math.round(from + (to - from) * p);
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}
function render(animate) {
  const set = (id, v) => animate ? countUp($(id), v) : ($(id).textContent = v);
  set("headCount", stats.H); set("tailCount", stats.T); set("streak", stats.streak);
  const total = stats.H + stats.T;
  $("barHead").style.width = total ? (stats.H / total * 100) + "%" : "50%";
  renderHistory();
}
function renderHistory() {
  $("history").replaceChildren(...stats.history.map(side => {
    const chip = document.createElement("span");
    chip.className = "chip " + side;
    chip.title = translations[language][side];
    chip.setAttribute("aria-label", chip.title);
    chip.textContent = chip.title[0];
    return chip;
  }));
}

/* ---------- Event ---------- */
button.addEventListener("click", (e) => {
  const r = button.getBoundingClientRect(), s = Math.max(r.width, r.height);
  const rip = document.createElement("span");
  rip.className = "ripple";
  rip.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  button.appendChild(rip); setTimeout(() => rip.remove(), 600);
  flipCoin();
});
coin.addEventListener("click", flipCoin);
document.addEventListener("keydown", (e) => { if (e.code === "Space" && !e.target.closest("button")) { e.preventDefault(); flipCoin(); } });
$("resetBtn").addEventListener("click", () => {
  Object.assign(stats, { H: 0, T: 0, streak: 0, last: null, history: [] });
  try { localStorage.removeItem("hnt-stats"); } catch {}
  outcome = null;
  if (!isFlipping) resultText.textContent = "-";
  render(true);
});

addEventListener("resize", resize);
applyLanguage(language, true);
resize(); drawBg(); drawConfetti(); render(false);

