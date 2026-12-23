/* =========================================================
   SITE CONFIG — edit these values for the client
   ========================================================= */
const CONFIG = {
  brandName: "Sweetaa Foods",
  orderEmail: "orders@sweetaafoods.com",
  // WhatsApp number that receives orders: country code + number, digits only.
  // Example for India: "919876543210"
  whatsappNumber: "919846811670",
};

/* All product content lives here. Bottles are drawn in code
   (see bottleSVG), so a new flavour only needs an entry below. */
const PRODUCTS = [
  {
    id: "ginger-mint", name: "Ginger with Mint", tagline: "Warm & Refreshing",
    label: ["Ginger", "& Mint"], icons: ["ginger", "mint"], decor: ["leaf", "slice", "leaf", "slice", "leaf"],
    color: "#5FAE3E", soft: "#EAF4E1",
    liquid: ["#3E8E1F", "#6DBE45", "#C8F08F"],
    size: "750 ml", tag: "Signature",
    description: "The warmth of fresh ginger meets the cool lift of mint — a lively, balanced syrup for sherbets, sodas and mocktails.",
    notes: ["Fresh ginger", "Cool mint", "Zesty finish"],
  },
  {
    id: "mint", name: "Mint", tagline: "Cool & Crisp",
    label: ["Mint"], icons: ["mint"], decor: ["leaf", "leaf", "leaf", "leaf", "leaf"],
    color: "#1F7A3A", soft: "#E3EFE5",
    liquid: ["#0E5A26", "#22934A", "#7FD99A"],
    size: "750 ml", tag: "Best Seller",
    description: "Pure, refreshing mint flavour that turns chilled water, lemonade or soda into an instant summer cooler.",
    notes: ["Garden mint", "Cooling", "Clean taste"],
  },
  {
    id: "ginger", name: "Ginger", tagline: "Bold & Golden",
    label: ["Ginger"], icons: ["ginger"], decor: ["slice", "slice", "root", "slice", "slice"],
    color: "#E8B629", soft: "#FCF3D6",
    liquid: ["#C98A0B", "#F2C230", "#FFF1A8"],
    size: "750 ml", tag: "Classic",
    description: "Golden ginger syrup with a gentle, warming spice — perfect in tea, juices, mocktails and traditional drinks.",
    notes: ["Warm spice", "Golden", "Smooth"],
  },
];

/* SAMPLE reviews — replace with the client's real customer reviews before launch. */
const SAMPLE_REVIEWS = [
  { name: "Customer Name", place: "Café Owner", rating: 5, text: "The mint syrup has become our most requested cooler. Consistent quality in every bottle." },
  { name: "Customer Name", place: "Home Baker", rating: 5, text: "The ginger syrup is perfect in our tea and lime juice. Customers keep asking for it." },
  { name: "Customer Name", place: "Restaurant Manager", rating: 5, text: "Reliable bulk delivery and great flavour. Our guests love the ginger-mint mocktail." },
];

/* =========================================================
   Helpers
   ========================================================= */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const pad = (n) => String(n).padStart(2, "0");
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const escapeHTML = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const storage = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* storage unavailable */ } },
};

/* =========================================================
   Premium bottle — drawn as SVG
   ========================================================= */
const SANS = "Inter, Arial, sans-serif";
// Juice-style bottle: short neck, long fluted shoulder, wide body, bulged base
const GLASS = "M124 104 L124 150 C124 232 42 262 42 372 L42 790 Q37 810 45 826 Q36 852 42 872 Q46 892 72 892 L248 892 Q274 892 278 872 Q284 852 275 826 Q283 810 278 790 L278 372 C278 262 196 232 196 150 L196 104 Z";

const ICONS = {
  mint: `<g><path d="M0-34C20-22 22 12 0 34C-22 12-20-22 0-34Z" fill="#3FAF5F"/>
      <path d="M0-28V38" stroke="#1F7A3A" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M0-14L11-22M0-2L13-10M0 10L11 3M0-14L-11-22M0-2L-13-10M0 10L-11 3" stroke="#1F7A3A" stroke-width="1.6" stroke-linecap="round"/></g>`,
  ginger: `<g><path d="M-36 8C-33-6-16-10-9-3C-7-18 9-21 13-8C21-15 36-8 32 5C38 13 27 23 15 19C4 27-11 25-17 17C-30 23-42 17-36 8Z" fill="#E2B56E" stroke="#A9773A" stroke-width="2"/>
      <path d="M-20 4Q-16 10-20 15M-2 2Q2 9-2 15M16 2Q20 8 16 12" fill="none" stroke="#A9773A" stroke-width="1.6" stroke-linecap="round"/></g>`,
};

let bottleUid = 0;
function bottleSVG(p) {
  const u = `b${++bottleUid}`;
  const [dark, mid, light] = p.liquid;
  const icons = p.icons.length === 2
    ? `<g transform="translate(128 588) scale(.9)">${ICONS[p.icons[0]]}</g>
       <g transform="translate(198 580) scale(.85) rotate(22)">${ICONS[p.icons[1]]}</g>`
    : `<g transform="translate(160 584) scale(1.05) ${p.icons[0] === "mint" ? "rotate(-12)" : ""}">${ICONS[p.icons[0]]}</g>`;
  const [big, small] = p.label.length === 2 ? [p.label[0], "WITH MINT"] : [p.label[0], "SYRUP"];
  const flutes = [-2, -1, 0, 1, 2].map((k) =>
    `<path d="M${160 + k * 13} 156 C${160 + k * 16} 230 ${160 + k * 40} 290 ${160 + k * 46} 372"/>`).join("");
  const bubbles = [[92, 330, 4], [214, 300, 3], [150, 250, 2.5], [236, 360, 5], [118, 380, 3], [70, 810, 3], [250, 840, 4], [200, 860, 2.5]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");
  const drops = [[54, 400, 3, 5], [268, 470, 2.5, 4], [60, 760, 2, 3.5], [262, 700, 3, 5]]
    .map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`).join("");
  const ridges = Array.from({ length: 14 }, (_, k) => `<path d="M${120 + k * 6} 26V84"/>`).join("");

  return `<svg class="bottle-svg" viewBox="0 0 320 900" role="img" aria-label="Sweetaa ${p.name} syrup bottle">
  <defs>
    <linearGradient id="${u}liq" x1="0" x2="1">
      <stop offset="0" stop-color="${dark}"/><stop offset=".16" stop-color="${mid}"/><stop offset=".4" stop-color="${light}"/>
      <stop offset=".62" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
    <linearGradient id="${u}cap" x1="0" x2="1">
      <stop offset="0" stop-color="#8E1414"/><stop offset=".3" stop-color="#E63B3B"/><stop offset=".45" stop-color="#FF8A80"/>
      <stop offset=".65" stop-color="#D62828"/><stop offset="1" stop-color="#7A1010"/></linearGradient>
    <linearGradient id="${u}shade" x1="0" x2="1">
      <stop offset="0" stop-color="#000" stop-opacity=".32"/><stop offset=".12" stop-color="#000" stop-opacity="0"/>
      <stop offset=".26" stop-color="#fff" stop-opacity=".22"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".86" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>
    <clipPath id="${u}clip"><path d="${GLASS}"/></clipPath>
  </defs>

  <!-- bottle & juice -->
  <path d="${GLASS}" fill="url(#${u}liq)"/>
  <g clip-path="url(#${u}clip)">
    <g fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.5">${flutes}</g>
    <path d="M42 790 Q37 810 45 826 Q36 852 42 872 L278 872 Q284 852 275 826 Q283 810 278 790Z" fill="#000" opacity=".1"/>
    <path d="M40 826 H280" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>
    <g fill="#fff" fill-opacity=".45">${bubbles}</g>

    <!-- wrap-around label -->
    <rect x="40" y="410" width="240" height="360" fill="#FFFDF7"/>
    <path d="M40 662 C100 640 150 690 210 668 C245 655 265 650 280 656 V770 H40Z" fill="${p.color}"/>
    <path d="M40 646 C95 628 150 676 210 654 C245 641 265 638 280 642 V656 C265 650 245 655 210 668 C150 690 100 640 40 662Z" fill="${p.color}" opacity=".35"/>
    <rect x="40" y="410" width="240" height="8" fill="#D62828"/>
    <rect x="40" y="764" width="240" height="6" fill="#D62828"/>

    <text x="160" y="478" font-family="${SANS}" font-weight="800" font-style="italic" font-size="44" letter-spacing="-1" fill="#D62828" text-anchor="middle" stroke="#FFFDF7" stroke-width="1">Sweetaa</text>
    <rect x="98" y="490" width="124" height="18" rx="9" fill="#F5C842"/>
    <text x="160" y="503" font-family="${SANS}" font-weight="700" font-size="8" letter-spacing="1.4" fill="#16213E" text-anchor="middle">SOUTH INDIAN DELITE</text>
    ${icons}
    <text x="160" y="${small === "SYRUP" ? 716 : 708}" font-family="${SANS}" font-weight="800" font-size="${big.length > 5 ? 34 : 40}" letter-spacing="1" fill="#fff" text-anchor="middle">${big.toUpperCase()}</text>
    <text x="160" y="${small === "SYRUP" ? 740 : 734}" font-family="${SANS}" font-weight="600" font-size="13" letter-spacing="4" fill="#fff" fill-opacity=".92" text-anchor="middle">${small}</text>
    <rect x="214" y="420" width="54" height="16" rx="8" fill="${p.color}" opacity=".9"/>
    <text x="241" y="431.5" font-family="${SANS}" font-weight="700" font-size="7.5" fill="#fff" text-anchor="middle">750 ml</text>

    <!-- roundness & shine -->
    <rect x="30" y="90" width="260" height="820" fill="url(#${u}shade)"/>
    <rect x="58" y="300" width="10" height="560" rx="5" fill="#fff" opacity=".35"/>
    <rect x="74" y="320" width="3" height="500" rx="1.5" fill="#fff" opacity=".25"/>
    <g fill="#fff" fill-opacity=".55">${drops}</g>
  </g>
  <path d="${GLASS}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>

  <!-- cap -->
  <path d="M108 104 H212 L214 118 H106Z" fill="url(#${u}cap)"/>
  <path d="M114 22 Q114 10 128 10 H192 Q206 10 206 22 L208 98 H112Z" fill="url(#${u}cap)"/>
  <g stroke="#5A0A0A" stroke-opacity=".25" stroke-width="2">${ridges}</g>
  <path d="M112 92 H208" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>
  <path d="M122 16 H198" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>
</svg>`;
}

/* Decorative ingredients that float around the bottle in the showcase */
const DECOR = {
  leaf: (c) => `<svg viewBox="-40 -40 80 80"><path d="M0-36C22-24 24 12 0 36C-24 12-22-24 0-36Z" fill="${c}"/>
      <path d="M0-30V36" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>
      <path d="M0-14L12-22M0-2L14-10M0 10L12 3M0-14L-12-22M0-2L-14-10M0 10L-12 3" stroke="#fff" stroke-opacity=".3" stroke-width="1.5"/></svg>`,
  slice: () => `<svg viewBox="-40 -40 80 80"><circle r="34" fill="#C99A52"/><circle r="29" fill="#F4DD95"/>
      <circle r="18" fill="none" stroke="#E2BE62" stroke-width="2"/><circle r="8" fill="#EBCB72"/></svg>`,
  root: () => `<svg viewBox="-44 -32 88 64"><path d="M-36 8C-33-6-16-10-9-3C-7-18 9-21 13-8C21-15 36-8 32 5C38 13 27 23 15 19C4 27-11 25-17 17C-30 23-42 17-36 8Z" fill="#D6A866" stroke="#A9773A" stroke-width="2"/></svg>`,
  drop: (c) => `<svg viewBox="-20 -28 40 56"><path d="M0-26C10-10 16-2 16 8A16 16 0 0 1-16 8C-16-2-10-10 0-26Z" fill="${c}" opacity=".85"/>
      <ellipse cx="-5" cy="4" rx="3.5" ry="6" fill="#fff" opacity=".5"/></svg>`,
};
// slot positions around the bottle: x/y in %, size in px, parallax speed, base rotation
const DECOR_SLOTS = [
  { x: 10, y: 18, s: 70, sp: 260, r: -30 },
  { x: 80, y: 12, s: 56, sp: 180, r: 25 },
  { x: 86, y: 62, s: 78, sp: 320, r: 60 },
  { x: 6, y: 70, s: 54, sp: 220, r: -70 },
  { x: 74, y: 90, s: 46, sp: 380, r: 15 },
  { x: 30, y: 4, s: 28, sp: 420, r: 0, drop: true },
  { x: 92, y: 38, s: 24, sp: 300, r: 0, drop: true },
];

/* =========================================================
   Header & navigation
   ========================================================= */
function initHeader() {
  const header = $(".site-header");
  const toggle = $(".nav-toggle");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 20);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toggle.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    toggle.setAttribute("aria-expanded", open);
  });
  $$(".main-nav a").forEach((a) => a.addEventListener("click", () => {
    document.body.classList.remove("nav-open");
    toggle.setAttribute("aria-expanded", "false");
  }));
}

/* =========================================================
   Hero bottles
   ========================================================= */
function renderHero() {
  $("#heroBottles").innerHTML = PRODUCTS.map((p) => `<div class="hero-bottle">${bottleSVG(p)}</div>`).join("");
}

/* =========================================================
   Pinned scroll showcase — one product per screen of scrolling.
   Each product: 3D bottle swap, floating ingredients with parallax,
   giant flavour word sliding behind, staggered text reveal.
   ========================================================= */
function initShowcase() {
  const section = $("#showcase");
  const stage = $("#scStage");
  const texts = $("#scTexts");
  const dots = $("#scDots");
  const bar = $("#scBar");
  const words = $("#scWords");
  const n = PRODUCTS.length;

  section.style.height = `${n * 100 + 40}vh`;
  $("#scTotal").textContent = pad(n);

  PRODUCTS.forEach((p, i) => {
    words.insertAdjacentHTML("beforeend", `<span class="sc-word" data-i="${i}">${p.label[0]}</span>`);
    stage.insertAdjacentHTML("beforeend", `
      <div class="sc-bottle" data-i="${i}"><div class="sc-bottle-inner">${bottleSVG(p)}</div></div>`);
    DECOR_SLOTS.forEach((slot, k) => {
      const kind = slot.drop ? "drop" : p.decor[k % p.decor.length];
      stage.insertAdjacentHTML("beforeend", `
        <div class="sc-decor" data-i="${i}" data-k="${k}"
             style="left:${slot.x}%;top:${slot.y}%;width:${slot.s}px;--d:${k * 70}ms">${DECOR[kind](p.color)}</div>`);
    });
    texts.insertAdjacentHTML("beforeend", `
      <div class="sc-text" data-i="${i}">
        <h2><span class="ln"><span>${p.name}</span></span><span class="ln tag"><span>${p.tagline}</span></span></h2>
        <p>${p.description}</p>
        <ul class="sc-notes">${p.notes.map((t) => `<li>${t}</li>`).join("")}</ul>
        <div class="sc-meta">
          <a href="#order" class="btn btn-dark" data-product="${p.id}">Order ${p.name}</a>
          <span class="size">${p.size}</span>
        </div>
      </div>`);
    dots.insertAdjacentHTML("beforeend",
      `<li><button type="button" aria-label="Show ${p.name}" data-i="${i}"><span>${pad(i + 1)}</span></button></li>`);
  });

  const bottles = $$(".sc-bottle", stage);
  const inners = bottles.map((b) => $(".sc-bottle-inner", b));
  const decor = $$(".sc-decor", stage);
  const textEls = $$(".sc-text", texts);
  const dotEls = $$("button", dots);
  const wordEls = $$(".sc-word", words);
  const disc = $(".showcase-disc", stage);
  let current = -1;

  function setActive(i) {
    if (i === current) return;
    current = i;
    const p = PRODUCTS[i];
    [bottles, textEls, dotEls, wordEls].forEach((list) => list.forEach((el, k) => {
      el.classList.toggle("active", k === i);
      el.classList.toggle("past", k < i);
    }));
    decor.forEach((d) => d.classList.toggle("active", Number(d.dataset.i) === i));
    section.style.setProperty("--product", p.color);
    section.style.setProperty("--product-soft", p.soft);
    $("#scIndex").textContent = pad(i + 1);
    disc.classList.remove("pulse"); void disc.offsetWidth; disc.classList.add("pulse");
  }

  let ticking = false;
  function update() {
    ticking = false;
    const rect = section.getBoundingClientRect();
    const scrollable = section.offsetHeight - window.innerHeight;
    const progress = clamp(-rect.top / scrollable, 0, 1);
    const f = progress * n;                   // e.g. 1.4 = 40% through product 2
    const i = Math.min(Math.floor(f), n - 1);
    bar.style.width = `${progress * 100}%`;
    setActive(i);
    if (reduceMotion) return;

    // bottle: gentle float + tilt tied to scroll within its own screen
    inners.forEach((el, k) => {
      const lp = f - k - 0.5;                 // -0.5 … 0.5 while this product is on screen
      el.style.transform = `translateY(${lp * -60}px) rotate(${lp * 10}deg)`;
    });
    // ingredients drift at different speeds (parallax) and spin
    decor.forEach((d) => {
      const slot = DECOR_SLOTS[d.dataset.k];
      const lp = f - Number(d.dataset.i) - 0.5;
      d.style.setProperty("--py", `${lp * -slot.sp}px`);
      d.style.setProperty("--rot", `${slot.r + lp * 120}deg`);
    });
    // giant word slides sideways
    words.style.transform = `translateX(${(0.5 - (f % 1)) * 18}%)`;
    // disc breathes with scroll
    disc.style.setProperty("--ds", 1 + Math.sin((f % 1) * Math.PI) * 0.06);
  }
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener("resize", update);
  update();

  dotEls.forEach((btn) => btn.addEventListener("click", () => {
    const i = Number(btn.dataset.i);
    const scrollable = section.offsetHeight - window.innerHeight;
    window.scrollTo({ top: section.offsetTop + scrollable * ((i + 0.5) / n), behavior: "smooth" });
  }));
}

/* =========================================================
   Product cards
   ========================================================= */
function renderCards() {
  $("#cardGrid").innerHTML = PRODUCTS.map((p) => `
    <article class="p-card reveal" style="--card-soft:${p.soft};--card-color:${p.color}">
      <div class="p-card-media">
        <span class="p-card-tag">${p.tag}</span>
        ${bottleSVG(p)}
      </div>
      <div class="p-card-body">
        <h3>${p.name}</h3>
        <p>${p.description}</p>
        <div class="p-card-foot">
          <span class="size">${p.size}</span>
          <a href="#order" data-product="${p.id}">Order →</a>
        </div>
      </div>
    </article>`).join("");
}

/* =========================================================
   About video
   ========================================================= */
function initVideo() {
  const video = $("#brandVideo");
  const frame = video.closest(".video-frame");
  $("#videoPlay").addEventListener("click", () => {
    video.controls = true;
    video.play().then(() => frame.classList.add("playing")).catch(() => {
      alert("Video coming soon. Add the brand video as sweetaa-intro-video.mp4.");
      video.controls = false;
    });
  });
  video.addEventListener("pause", () => { if (video.ended) frame.classList.remove("playing"); });
}

/* =========================================================
   Reviews
   ========================================================= */
function initReviews() {
  const grid = $("#reviewGrid");
  const form = $("#reviewForm");
  const starWrap = $("#starInput");
  const errorEl = $("#reviewError");
  let rating = 0;

  const allReviews = () => [...storage.get("userReviews", []), ...SAMPLE_REVIEWS];

  function render() {
    const list = allReviews();
    grid.innerHTML = list.map((r) => `
      <article class="review">
        <span class="stars" aria-label="${r.rating} out of 5 stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</span>
        <blockquote>“${escapeHTML(r.text)}”</blockquote>
        <div class="review-author">
          <span class="avatar">${escapeHTML(r.name.trim().charAt(0).toUpperCase())}</span>
          <div><strong>${escapeHTML(r.name)}</strong>${r.place ? `<small>${escapeHTML(r.place)}</small>` : ""}</div>
        </div>
      </article>`).join("");
    const avg = list.reduce((s, r) => s + r.rating, 0) / list.length;
    $("#ratingText").textContent = `${avg.toFixed(1)} average from ${list.length} reviews`;
  }

  for (let i = 1; i <= 5; i++) {
    starWrap.insertAdjacentHTML("beforeend",
      `<button type="button" role="radio" aria-checked="false" aria-label="${i} star${i > 1 ? "s" : ""}" data-v="${i}">★</button>`);
  }
  const stars = $$("button", starWrap);
  const paint = (v) => stars.forEach((s, k) => s.classList.toggle("on", k < v));
  stars.forEach((s) => {
    s.addEventListener("mouseenter", () => paint(+s.dataset.v));
    s.addEventListener("click", () => {
      rating = +s.dataset.v;
      stars.forEach((b) => b.setAttribute("aria-checked", String(+b.dataset.v === rating)));
      paint(rating);
    });
  });
  starWrap.addEventListener("mouseleave", () => paint(rating));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!rating) return (errorEl.textContent = "Please select a star rating.");
    if (!data.name.trim() || !data.text.trim()) return (errorEl.textContent = "Please add your name and review.");
    errorEl.textContent = "";
    const saved = storage.get("userReviews", []);
    saved.unshift({ name: data.name.trim(), place: data.place.trim(), text: data.text.trim(), rating });
    storage.set("userReviews", saved);
    form.reset(); rating = 0; paint(0);
    render();
    grid.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  render();
}

/* =========================================================
   Order form → WhatsApp
   ========================================================= */
function initOrder() {
  const wrap = $("#orderProducts");
  const form = $("#orderForm");
  const errorEl = $("#orderError");

  wrap.innerHTML = PRODUCTS.map((p) => `
    <div class="op-row" data-id="${p.id}">
      <div class="op-thumb">${bottleSVG(p)}</div>
      <div><strong>${p.name} Syrup</strong><small>${p.size} bottle</small></div>
      <div class="stepper">
        <button type="button" data-step="-1" aria-label="Decrease ${p.name}">−</button>
        <input type="number" min="0" max="9999" value="0" name="qty-${p.id}" aria-label="${p.name} bottles" inputmode="numeric">
        <button type="button" data-step="1" aria-label="Increase ${p.name}">+</button>
      </div>
    </div>`).join("");

  const rows = $$(".op-row", wrap);
  const qtyOf = (row) => Math.max(0, parseInt($("input", row).value, 10) || 0);

  function refresh() {
    let total = 0;
    rows.forEach((row) => { const q = qtyOf(row); total += q; row.classList.toggle("selected", q > 0); });
    $("#orderTotal").textContent = total;
  }

  wrap.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-step]");
    if (!btn) return;
    const input = $("input", btn.closest(".op-row"));
    input.value = Math.max(0, (parseInt(input.value, 10) || 0) + Number(btn.dataset.step));
    refresh();
  });
  wrap.addEventListener("input", refresh);

  // "Order" links elsewhere on the page pre-select that product
  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-product]");
    if (!link) return;
    const row = rows.find((r) => r.dataset.id === link.dataset.product);
    if (!qtyOf(row)) $("input", row).value = 1;
    refresh();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const items = rows.map((r) => ({ p: PRODUCTS.find((x) => x.id === r.dataset.id), q: qtyOf(r) })).filter((x) => x.q > 0);

    $$(".field", form).forEach((f) => f.classList.remove("invalid"));
    const missing = ["name", "phone", "address"].filter((k) => !String(data[k] || "").trim());
    if (data.phone && !form.elements.phone.checkValidity()) missing.push("phone");
    missing.forEach((k) => form.elements[k].closest(".field").classList.add("invalid"));

    if (!items.length) return (errorEl.textContent = "Please select at least one product and quantity.");
    if (missing.length) return (errorEl.textContent = "Please fill in your name, a valid phone number and delivery address.");
    errorEl.textContent = "";

    const total = items.reduce((s, x) => s + x.q, 0);
    const opt = (label, v) => (v && v.trim() ? `${label}: ${v.trim()}` : null);
    // WhatsApp formatting: *bold*
    const message = [
      `*New Order — ${CONFIG.brandName}*`,
      " ",
      "*Products*",
      ...items.map((x) => `• ${x.p.name} Syrup (${x.p.size}) × ${x.q}`),
      `*Total bottles: ${total}*`,
      " ",
      "*Customer*",
      `Name: ${data.name.trim()}`,
      opt("Business", data.business),
      `Phone: ${data.phone.trim()}`,
      opt("Email", data.email),
      `Address: ${data.address.trim()}`,
      opt("Notes", data.notes),
    ].filter(Boolean).join("\n");

    const waLink = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
    $("#orderSummary").textContent = message.replace(/\*/g, "");
    $("#sendWhatsapp").href = waLink;
    $("#sendEmail").href = `mailto:${CONFIG.orderEmail}?subject=${encodeURIComponent("New Order Request")}&body=${encodeURIComponent(message.replace(/\*/g, ""))}`;

    // Open WhatsApp straight away with the order typed in; the modal stays as a fallback.
    window.open(waLink, "_blank", "noopener");
    openModal();
  });

  const modal = $("#orderModal");
  function openModal() { modal.hidden = false; document.body.style.overflow = "hidden"; $("#modalClose").focus(); }
  function closeModal() { modal.hidden = true; document.body.style.overflow = ""; }
  $("#modalClose").addEventListener("click", () => { closeModal(); form.reset(); refresh(); });
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });
}

/* =========================================================
   Reveal-on-scroll
   ========================================================= */
function initReveal() {
  const els = $$(".reveal");
  if (!("IntersectionObserver" in window)) return els.forEach((el) => el.classList.add("in"));
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  els.forEach((el, i) => { el.style.transitionDelay = `${(i % 5) * 70}ms`; io.observe(el); });
}

/* =========================================================
   Boot
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  $("#year").textContent = new Date().getFullYear();
  initHeader();
  renderHero();
  initShowcase();
  renderCards();
  initVideo();
  initReviews();
  initOrder();
  initReveal();
});
