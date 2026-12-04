/* =====================================================================
   SWADISHTAM — main.js (v4)
   Content comes from js/config.js (window.SWADISHTAM).

   Scrolling: native browser scrolling (no smooth-scroll library).
   The previous library cancelled every wheel/trackpad event while the
   order drawer was open, which is why the drawer could only be scrolled
   by dragging its scrollbar.

   Stability rules used throughout:
   • the menu is rendered once; cart changes patch the affected row only
   • every quantity control has a fixed size (no reflow when it changes)
   • animations use transform/opacity only
   • scroll work is batched into one requestAnimationFrame per frame
   ===================================================================== */
(() => {
  "use strict";
  const C = window.SWADISHTAM;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rupee = (n) => "₹" + Number(n).toLocaleString("en-IN");
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
  };
  const DEMO = !!(C.demo && C.demo.on);
  const ZOMATO = (C.social.find((s) => s.id === "zomato") || {}).url || "#";
  const wa = (text) => `https://wa.me/${C.contact.whatsapp}?text=${encodeURIComponent(text)}`;
  const mapsDir = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(C.location.mapsQuery)}`;
  const gsap = window.gsap && window.ScrollTrigger ? window.gsap : null;
  if (gsap) gsap.registerPlugin(window.ScrollTrigger);

  let toastT;
  const toast = (m) => { const t = $("[data-toast]"); t.textContent = m; t.classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("is-on"), 2400); };

  /* ---------------- static content ---------------- */
  function renderStatic() {
    const phones = C.contact.phones, L = C.location;
    if (DEMO) {
      // demo mode: the call buttons become links to the shop's own Zomato page
      $$("[data-tel]").forEach((a) => { a.href = ZOMATO; a.target = "_blank"; a.rel = "noopener"; a.textContent = a.closest(".actionbar") ? "Zomato" : "Order on Zomato ↗"; });
    } else {
      $$("[data-tel]").forEach((a) => { const p = phones[+a.dataset.tel] || phones[0]; a.href = `tel:${p.tel}`; });
      $$("[data-tel-label]").forEach((s) => (s.textContent = (phones[+s.dataset.telLabel] || {}).display || ""));
    }
    $$("[data-directions]").forEach((a) => (a.href = mapsDir));
    const addr = `${esc(L.line1)}<br>${esc(L.line2)}<br>${esc(L.city)}`;
    $("[data-address]").innerHTML = addr; $("[data-f-address]").innerHTML = addr;
    const icons = {
      instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/></svg>',
      zomato: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16l-1.5 12h-13zM9 7a3 3 0 0 1 6 0"/></svg>',
      magicpin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>' };
    $("[data-f-social]").innerHTML = C.social.map((s) => `<a class="social-pill" href="${esc(s.url)}" target="_blank" rel="noopener">${icons[s.id] || ""}${esc(s.label)}</a>`).join("");
    $("[data-visit-social]").innerHTML = C.social.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${icons[s.id] || ""}${esc(s.label)}</a>`).join("");
    if (DEMO) $("[data-f-phones]").innerHTML = `<a class="ulink" href="${ZOMATO}" target="_blank" rel="noopener">Order on Zomato ↗</a><span class="demo-note">Phone and WhatsApp are switched off in this demo.</span>`;
    else $("[data-f-phones]").innerHTML = phones.map((p) => `<a class="ulink" href="tel:${p.tel}">${esc(p.display)}</a>`).join("") + `<a class="ulink" href="${wa("Namaste Swadishtam!")}" target="_blank" rel="noopener">WhatsApp</a>`;
    $("[data-fssai]").textContent = `Sample FSSAI No. (demo only): ${C.business.fssai}`;
    if (DEMO) {
      $$("[data-mithai-ask]").forEach((a) => { a.href = "#visit"; a.removeAttribute("target"); a.textContent = "Visit the shop"; });
      $$("[data-bulk]").forEach((a) => { if (a.classList.contains("visit__bulk")) { a.hidden = true; return; } a.href = "#menu"; a.removeAttribute("target"); a.textContent = "Browse the menu"; });
      const lede = $(".menu__lede"); if (lede) lede.textContent = "Add dishes to try the ordering flow. This is a demo: no order is placed or sent to the shop.";
    } else {
      $$("[data-mithai-ask]").forEach((a) => (a.href = wa("Namaste Swadishtam! What mithai do you have today? Please share prices and box sizes.")));
      $$("[data-bulk]").forEach((a) => (a.href = wa("Namaste Swadishtam! I'd like to ask about an order for a function / festival.\n\nOccasion:\nDate:\nWhat I need:")));
    }
    $("[data-year]").textContent = new Date().getFullYear();
    const ld = { "@context": "https://schema.org", "@type": "FoodEstablishment", name: C.business.name, foundingDate: String(C.business.since),
      ...(DEMO ? {} : { telephone: phones[0].tel }), servesCuisine: ["Indian sweets", "North Indian", "Chinese", "Rolls"], sameAs: C.social.map((s) => s.url),
      address: { "@type": "PostalAddress", streetAddress: `${L.line1}, ${L.line2}`, addressLocality: "Ghaziabad", addressRegion: "Uttar Pradesh", postalCode: "201014", addressCountry: "IN" } };
    if (C.hours.verified) ld.openingHours = `Mo-Su ${C.hours.open}-${C.hours.close}`;
    $("#ld").textContent = JSON.stringify(ld);
  }

  /* ---------------- hours (Indirapuram time) ---------------- */
  const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const fmt = (min) => { const h = Math.floor(min / 60) % 24, m = min % 60; return `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""} ${h >= 12 ? "PM" : "AM"}`; };
  function nowIST() {
    const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", weekday: "short", hour12: false }).formatToParts(new Date());
    const g = (t) => p.find((x) => x.type === t).value;
    return { min: (+g("hour") % 24) * 60 + +g("minute"), day: { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[g("weekday")] };
  }
  function initHours() {
    const H = C.hours, o = toMin(H.open), c = toMin(H.close), pill = $("[data-status]");
    const tick = () => { const { min, day } = nowIST(); const open = H.days.includes(day) && min >= o && min < c;
      pill.classList.toggle("is-open", open); pill.lastElementChild.textContent = open ? `Open now · till ${fmt(c)}` : `Closed · opens ${fmt(o)}`; };
    tick(); setInterval(tick, 60000);
    $("[data-hours]").textContent = `Open ${fmt(o)} – ${fmt(c)}, every day${H.verified ? "." : (DEMO ? " (as listed online)." : " (as listed online; call to confirm).")}`;
  }

  /* ---------------- native scrolling + nav ---------------- */
  const navH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 80;
  function scrollToEl(el, extra = 0) {
    const top = el === document.body ? 0 : el.getBoundingClientRect().top + scrollY - extra;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
    if (el !== document.body) { if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); }
  }
  function initNav() {
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]'); if (!a || a.closest("[data-index]")) return;
      const id = a.getAttribute("href"), t = id === "#top" ? document.body : $(id); if (!t) return;
      e.preventDefault(); closeCart(true); scrollToEl(t);
    });
    const nav = $("[data-nav]"), bar = $("[data-actionbar]");
    let last = scrollY, ticking = false;
    const update = () => {
      ticking = false; const y = scrollY;
      const hide = y > last + 4 && y > 300, show = y < last - 4 || y < 300;
      if (hide) document.body.classList.add("nav-hidden"); else if (show) document.body.classList.remove("nav-hidden");
      bar.classList.toggle("is-on", y > innerHeight * 0.7);
      last = y;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
    nav.addEventListener("focusin", () => document.body.classList.remove("nav-hidden"));
    const links = $$(".nav__links a");
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((l) => { const on = l.hash === "#" + en.target.id; l.classList.toggle("is-active", on); on ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current"); });
    }), { rootMargin: "-45% 0px -50% 0px" });
    ["plates", "mithai", "menu", "visit"].forEach((id) => io.observe(document.getElementById(id)));
    $("[data-top]").addEventListener("click", () => { scrollToEl(document.body); $(".nav__brand").focus({ preventScroll: true }); });
  }

  /* ---------------- loader (restored) ---------------- */
  function initLoader(done) {
    const l = $(".loader"); let seen = false;
    try { seen = sessionStorage.getItem("sw-seen") === "1"; } catch { /* */ }
    const finish = () => { l.classList.add("is-done"); document.body.classList.remove("is-loading"); setTimeout(() => l.remove(), 900); done(); };
    if (reduced || seen) { l.remove(); document.body.classList.remove("is-loading"); return done(); }
    try { sessionStorage.setItem("sw-seen", "1"); } catch { /* */ }
    Promise.race([Promise.all([document.fonts ? document.fonts.ready : 0, new Promise((r) => setTimeout(r, 1000))]), new Promise((r) => setTimeout(r, 2400))]).then(finish);
  }

  /* ---------------- hero: draggable, tilting dish (restored v2/v3 behaviour) ---------------- */
  function initHero() {
    const dish = $("[data-dish]"), main = $(".dish-layer--main", dish), layers = $$(".dish-layer", dish);
    if (!gsap || reduced) return;
    const tl = gsap.timeline({ defaults: { ease: "expo.out", duration: 1.6 } });
    tl.from(".hero__line > span", { yPercent: 105, stagger: 0.12 })
      .from(main, { y: -innerHeight * 0.5, rotate: -40, scale: 0.7, duration: 1.8, ease: "power4.out" }, 0.15)
      .from(".hero__kicker, .hero__foot > *, .hero__hint", { y: 20, opacity: 0, stagger: 0.08, duration: 1 }, 0.7);

    // pointer parallax by depth
    let dragging = false, sx = 0, sy = 0;
    if (fine) {
      const set = layers.map((el) => ({ el, d: +el.dataset.depth, x: gsap.quickTo(el, "x", { duration: 1, ease: "power3" }), y: gsap.quickTo(el, "y", { duration: 1, ease: "power3" }) }));
      $(".hero").addEventListener("pointermove", (e) => {
        if (dragging) return;
        const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
        set.forEach((s) => { if (s.el === main) return; s.x(nx * 40 * s.d); s.y(ny * 30 * s.d); });
        gsap.to(main, { rotateZ: nx * 6, duration: 1.2, ease: "power3" });
      });
    }
    // drag the dish — springs back. Touch keeps vertical scrolling (touch-action: pan-y, no pointer capture).
    dish.addEventListener("pointerdown", (e) => {
      dragging = true; sx = e.clientX; sy = e.clientY;
      if (e.pointerType === "mouse") dish.setPointerCapture(e.pointerId);
      gsap.to(main, { scale: 1.06, duration: 0.4, ease: "power3" });
    });
    dish.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      gsap.to(main, { x: dx, y: dy, rotateZ: dx * 0.05, duration: 0.3, ease: "power3" });
    });
    const release = () => {
      if (!dragging) return; dragging = false; dish.classList.add("was-dragged");
      gsap.to(main, { x: 0, y: 0, rotateZ: 0, scale: 1, duration: 1.4, ease: "elastic.out(1, 0.45)" });
    };
    dish.addEventListener("pointerup", release); dish.addEventListener("pointercancel", release); dish.addEventListener("pointerleave", release);

    // on scroll: the two words slide apart and the dish turns
    const st = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
    gsap.to(".hero__line--top > span", { xPercent: -30, ease: "none", scrollTrigger: st });
    gsap.to(".hero__line--bot > span", { xPercent: 30, ease: "none", scrollTrigger: st });
    gsap.to(dish, { rotate: 22, scale: 1.15, yPercent: 30, ease: "none", scrollTrigger: st });
  }

  /* ---------------- statement: words fill in (restored) ---------------- */
  function initStatement() {
    const el = $("[data-fill]");
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((w) => { if (!w) return; if (/^\s+$/.test(w)) frag.append(w); else { const s = document.createElement("span"); s.className = "w"; s.textContent = w; frag.append(s); } });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) { n.classList.add("w"); }
    });
    walk(el);
    if (!gsap || reduced) return;
    gsap.to($$(".w", el), { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true } });
  }

  /* ---------------- category plates ---------------- */
  function initPlates() {
    const S = C.slides, root = $("[data-plates]"), plate = $("[data-plate]"), img = $("[data-p-img]"), tabs = $("[data-p-tabs]");
    let i = 0, busy = false;
    $("[data-p-total]").textContent = String(S.length).padStart(2, "0");
    tabs.innerHTML = S.map((s, n) => `<button type="button" role="tab" aria-selected="${n === 0}" tabindex="${n ? -1 : 0}" data-go="${n}"><span>${esc(s.en)}</span><span lang="hi">${esc(s.hi)}</span></button>`).join("");
    // Preload and keep every plate image (held in `cache` so the browser can't drop them), so a swap
    // never waits on the network or on decoding. Without this the previous image could flash first.
    const cache = S.map((s) => { const p = new Image(); p.decoding = "async"; p.src = s.img; return p; });
    cache.forEach((p) => p.decode && p.decode().catch(() => {}));
    const paint = (n) => {
      const s = S[n];
      root.style.setProperty("--tone", s.tone);
      img.src = s.img; img.alt = s.alt; img.width = s.w; img.height = s.h;
      $("[data-p-ghost]").textContent = s.hi;
      $("[data-p-no]").textContent = String(n + 1).padStart(2, "0");
      $("[data-p-bar]").style.transform = `scaleX(${(n + 1) / S.length})`;
      $("[data-p-en]").textContent = s.en; $("[data-p-hi]").textContent = s.hi;
      $("[data-p-desc]").textContent = s.desc; $("[data-p-cta]").textContent = s.cta;
      $$("button", tabs).forEach((b, k) => { b.setAttribute("aria-selected", k === n); b.tabIndex = k === n ? 0 : -1; });
    };
    const go = (n, dir = 1) => {
      n = (n + S.length) % S.length; if (n === i || busy) return;
      if (!gsap || reduced) { i = n; paint(i); return; }
      busy = true;
      const tl = gsap.timeline({ onComplete: () => (busy = false) });
      tl
        .to(plate, { rotate: -50 * dir, xPercent: -35 * dir, opacity: 0, scale: 0.85, duration: 0.45, ease: "power3.in" })
        .to(".plates__name > span, .plates__desc", { yPercent: -40, opacity: 0, stagger: 0.04, duration: 0.3, ease: "power2.in" }, 0)
        .to("[data-p-ghost]", { opacity: 0, duration: 0.3 }, 0)
        .add(() => {
          // swap the picture while the plate is invisible, and only fade it back in once the new image is ready
          i = n; paint(i); tl.pause();
          const resume = () => tl.paused() && tl.resume();
          Promise.resolve(img.decode ? img.decode() : null).catch(() => {}).then(resume);
          setTimeout(resume, 1500);
        })
        .fromTo(plate, { rotate: 60 * dir, xPercent: 35 * dir, opacity: 0, scale: 0.85 }, { rotate: 0, xPercent: 0, opacity: 1, scale: 1, duration: 1.1, ease: "expo.out" })
        .fromTo(".plates__name > span, .plates__desc", { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.06, duration: 0.8, ease: "expo.out" }, "<0.1")
        .to("[data-p-ghost]", { opacity: 1, duration: 0.8 }, "<");
    };
    paint(0);
    $("[data-p-next]").addEventListener("click", () => go(i + 1, 1));
    $("[data-p-prev]").addEventListener("click", () => go(i - 1, -1));
    tabs.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) go(+b.dataset.go, +b.dataset.go > i ? 1 : -1); });
    tabs.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { go(i + 1, 1); $$("button", tabs)[(i) % S.length]?.focus(); } if (e.key === "ArrowLeft") { go(i - 1, -1); } });
    $("[data-p-cta]").addEventListener("click", () => jumpTo(S[i].jump));
    // horizontal swipe on touch; vertical movement is left to the browser (touch-action: pan-y)
    let x0 = null, y0 = null;
    root.addEventListener("pointerdown", (e) => { if (e.target.closest("button,a")) return; x0 = e.clientX; y0 = e.clientY; });
    root.addEventListener("pointerup", (e) => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) go(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); });
    // gentle tilt toward the pointer (transform only)
    if (gsap && fine && !reduced) {
      const rx = gsap.quickTo(img, "x", { duration: 1, ease: "power3" }), ry = gsap.quickTo(img, "y", { duration: 1, ease: "power3" }), rr = gsap.quickTo(img, "rotation", { duration: 1.2, ease: "power3" });
      $("[data-p-stage]").addEventListener("pointermove", (e) => { const r = plate.getBoundingClientRect(); const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5; rx(nx * 22); ry(ny * 16); rr(nx * 6); });
      $("[data-p-stage]").addEventListener("pointerleave", () => { rx(0); ry(0); rr(0); });
      gsap.from(plate, { scale: 0.7, rotate: -25, opacity: 0, ease: "none", scrollTrigger: { trigger: root, start: "top 85%", end: "top 30%", scrub: 0.8 } });
    }
  }

  /* ---------------- menu ---------------- */
  const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const items = C.menu.filter((m, k, arr) => arr.findIndex((x) => x.name === m.name) === k);
  const byId = Object.fromEntries(items.map((m) => [m.id, m]));
  const catOf = Object.fromEntries(C.categories.map((c) => [c.id, c]));
  const choice = {}; // selected option per item id

  function rowHTML(it) {
    const opts = it.options ? `<div class="opts" role="radiogroup" aria-label="${esc(it.options.label)} for ${esc(it.name)}">${it.options.choices.map((c, k) => `<button type="button" role="radio" class="opt" aria-checked="${k === 0}" data-opt="${esc(c)}">${esc(c)}</button>`).join("")}</div>` : "";
    return `<li class="dish" data-id="${it.id}" data-search="${esc(norm(it.name + " " + (it.desc || "") + " " + catOf[it.cat].label))}">
      <div class="dish__main">
        <div class="dish__line"><h4 class="dish__name">${esc(it.name)}</h4><span class="dish__dots" aria-hidden="true"></span><span class="dish__price">${rupee(it.price)}</span></div>
        ${it.desc ? `<p class="dish__desc">${esc(it.desc)}</p>` : ""}${opts}
      </div>
      <div class="qty" data-qty="0">
        <button type="button" class="qty__add" data-inc="${it.id}" aria-label="Add ${esc(it.name)}, ${rupee(it.price)}"><span aria-hidden="true">+</span><span class="qty__add-txt">Add</span></button>
        <div class="qty__step" role="group" aria-label="Quantity of ${esc(it.name)}">
          <button type="button" data-dec="${it.id}" aria-label="One less ${esc(it.name)}" tabindex="-1">−</button>
          <output aria-live="polite">0</output>
          <button type="button" data-inc="${it.id}" aria-label="One more ${esc(it.name)}" tabindex="-1">+</button>
        </div>
      </div>
    </li>`;
  }
  function buildMenu() {
    $("[data-menu]").innerHTML = C.categories.map((c, k) => {
      const list = items.filter((it) => it.cat === c.id); if (!list.length) return "";
      return `<section class="msec" id="m-${c.id}" aria-labelledby="mh-${c.id}">
        <header class="msec__head">
          <span class="msec__no">${String(k + 1).padStart(2, "0")}</span>
          <div class="msec__titles">
            ${c.brand ? `<p class="msec__brand">${esc(c.brand)}</p>` : ""}
            <h3 id="mh-${c.id}">${esc(c.label)}</h3>
            <p class="msec__hi" lang="hi">${esc(c.hi)}</p>
          </div>
          <span class="msec__count">${list.length} ${list.length === 1 ? "dish" : "dishes"}</span>
        </header>
        <ul class="dishes">${list.map(rowHTML).join("")}</ul>
      </section>`;
    }).join("") + `<div class="menu__empty" data-empty hidden><strong>No dishes match.</strong>Try “paneer”, “naan” or “noodles”, or <button type="button" class="textbtn" data-search-reset>clear the search</button>.</div>`;
    $("[data-index]").insertAdjacentHTML("beforeend", C.categories.map((c) => `<a href="#m-${c.id}" data-cat="${c.id}"><span>${esc(c.label)}</span><small lang="hi">${esc(c.hi)}</small></a>`).join(""));
  }
  // Patch one row in place: no re-render, fixed-size control, so nothing around it moves.
  function syncRow(id) {
    const q = cart.qty(id);
    $$(`.dish[data-id="${id}"]`).forEach((row) => {
      const box = $(".qty", row); const was = +box.dataset.qty;
      box.dataset.qty = q; $("output", box).textContent = q;
      row.classList.toggle("is-in", q > 0);
      $(".qty__add", box).tabIndex = q ? -1 : 0;
      $$(".qty__step button", box).forEach((b) => (b.tabIndex = q ? 0 : -1));
      if (q && was !== q && !reduced) { const o = $("output", box); o.classList.remove("tick"); void o.offsetWidth; o.classList.add("tick"); }
    });
  }
  let query = "";
  function applySearch() {
    const q = norm(query.trim()); let total = 0;
    $$(".msec").forEach((sec) => {
      let n = 0; $$(".dish", sec).forEach((d) => { const hit = !q || d.dataset.search.includes(q); d.hidden = !hit; if (hit) n++; });
      sec.hidden = n === 0; total += n;
      const link = $(`[data-index] [data-cat="${sec.id.slice(2)}"]`); if (link) link.classList.toggle("is-dim", n === 0);
    });
    $("[data-empty]").hidden = total > 0;
    $("[data-menu-status]").textContent = q ? `${total} dish${total === 1 ? "" : "es"} match “${query.trim()}”` : "";
    window.ScrollTrigger && window.ScrollTrigger.refresh();
    moveInk();
  }
  let activeCat = C.categories[0].id;
  function moveInk() {
    const a = $(`[data-index] [data-cat="${activeCat}"]`), ink = $("[data-ink]"); if (!a) return;
    const horizontal = getComputedStyle($("[data-index]")).flexDirection === "row";
    ink.style.transform = horizontal ? `translate3d(${a.offsetLeft}px,0,0)` : `translate3d(0,${a.offsetTop}px,0)`;
    ink.style.width = horizontal ? a.offsetWidth + "px" : ""; ink.style.height = horizontal ? "" : a.offsetHeight + "px";
  }
  function setActive(id) {
    if (id === activeCat) return; activeCat = id;
    $$("[data-index] a").forEach((a) => { const on = a.dataset.cat === id; a.classList.toggle("is-active", on); on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
    moveInk();
    const idx = $("[data-index]"), a = $(`[data-cat="${id}"]`, idx);
    if (idx.scrollWidth > idx.clientWidth) idx.scrollTo({ left: a.offsetLeft - idx.clientWidth / 2 + a.offsetWidth / 2, behavior: reduced ? "auto" : "smooth" });
  }
  function jumpTo(cat) { const sec = document.getElementById("m-" + cat); if (!sec) return; setActive(cat); scrollToEl(sec, navH() + (matchMedia("(max-width: 900px)").matches ? 64 : 12)); }
  function initMenu() {
    buildMenu();
    $$("[data-index] a")[0].classList.add("is-active");
    requestAnimationFrame(moveInk); addEventListener("resize", moveInk);
    $("[data-index]").addEventListener("click", (e) => { const a = e.target.closest("[data-cat]"); if (!a) return; e.preventDefault(); jumpTo(a.dataset.cat); });
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id.slice(2)); }), { rootMargin: "-30% 0px -65% 0px" });
    $$(".msec").forEach((s) => io.observe(s));
    const input = $("[data-search]"), clear = $("[data-search-clear]"); let t;
    input.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { query = input.value; clear.hidden = !query; applySearch(); }, 140); });
    const reset = () => { input.value = ""; query = ""; clear.hidden = true; applySearch(); input.focus(); };
    clear.addEventListener("click", reset);
    $("[data-menu]").addEventListener("click", (e) => {
      if (e.target.closest("[data-search-reset]")) return reset();
      const opt = e.target.closest(".opt");
      if (opt) { const row = opt.closest(".dish"); $$(".opt", row).forEach((o) => o.setAttribute("aria-checked", o === opt)); choice[row.dataset.id] = opt.dataset.opt; return; }
      const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
      if (inc) {
        const id = inc.dataset.inc, first = !cart.qty(id);
        cart.add(id, choice[id]);
        if (first) { pop(inc); $(`.dish[data-id="${id}"] .qty__step [data-inc]`).focus({ preventScroll: true }); }
      }
      if (dec) {
        const id = dec.dataset.dec; cart.change(id, -1);
        if (!cart.qty(id)) $(`.dish[data-id="${id}"] .qty__add`).focus({ preventScroll: true });
      }
    });
    $$(".dish").forEach((d) => syncRow(d.dataset.id));
  }

  /* ---------------- cart ---------------- */
  const cart = {
    lines: store.get("sw-cart-v4", []).filter((l) => l && byId[l.id] && l.qty > 0),
    qty(id) { return this.lines.filter((l) => l.id === id).reduce((s, l) => s + l.qty, 0); },
    key(id, opt) { return opt ? `${id}|${opt}` : id; },
    add(id, opt) {
      const it = byId[id]; if (!it) return; if (it.options && !opt) opt = it.options.choices[0];
      const k = this.key(id, opt), l = this.lines.find((x) => x.k === k);
      l ? l.qty++ : this.lines.push({ k, id, opt: opt || "", qty: 1 });
      this.commit([id]); if (!l) toast(`Added ${it.name}${opt ? " · " + opt : ""}`);
    },
    // change by item id (menu row) — adjusts the most recent line for that item
    change(id, d) { const l = [...this.lines].reverse().find((x) => x.id === id); if (l) this.changeLine(l.k, d); },
    changeLine(k, d) { const l = this.lines.find((x) => x.k === k); if (!l) return; l.qty += d; if (l.qty <= 0) this.lines = this.lines.filter((x) => x !== l); this.commit([l.id]); },
    removeLine(k) { const l = this.lines.find((x) => x.k === k); this.lines = this.lines.filter((x) => x.k !== k); if (l) this.commit([l.id]); },
    clear() { const ids = [...new Set(this.lines.map((l) => l.id))]; this.lines = []; this.commit(ids); },
    count() { return this.lines.reduce((s, l) => s + l.qty, 0); },
    subtotal() { return this.lines.reduce((s, l) => s + byId[l.id].price * l.qty, 0); },
    totals() { const sub = this.subtotal(), fee = C.delivery.fee; const feeKnown = typeof fee === "number"; return { sub, fee, feeKnown, total: feeKnown ? sub + fee : sub }; },
    commit(changedIds) { store.set("sw-cart-v4", this.lines); changedIds.forEach(syncRow); renderCartUI(); },
    message(form) {
      const f = new FormData(form), t = this.totals(), g = (k) => (f.get(k) || "").toString().trim();
      const lines = this.lines.map((l, k) => { const it = byId[l.id]; return `${k + 1}. ${it.name}${l.opt ? ` (${l.opt})` : ""} × ${l.qty} @ ${rupee(it.price)} = ${rupee(it.price * l.qty)}`; });
      return ["*New delivery order request: Swadishtam website*", "", "*Order*", ...lines, "",
        `Subtotal: ${rupee(t.sub)}`, t.feeKnown ? `Delivery charge: ${rupee(t.fee)}` : "Delivery charge: please confirm",
        t.feeKnown ? `*Total: ${rupee(t.total)}*` : `*Total: ${rupee(t.sub)} + delivery (if any)*`, "",
        "*Deliver to*", g("name"), `Phone: ${g("phone")}`, g("house"), g("area"), g("landmark") ? `Landmark: ${g("landmark")}` : "", `PIN: ${g("pin")}`,
        g("note") ? `\nInstructions: ${g("note")}` : "", "", "Please confirm availability, delivery charge and time. Thank you."]
        .filter((x, k, a) => !(x === "" && a[k - 1] === "")).join("\n");
    },
  };

  // Cart UI: counts and totals are text updates; drawer lines are keyed and patched in place.
  function lineHTML(l) {
    const it = byId[l.id];
    return `<li class="item" data-k="${esc(l.k)}">
      <div><h3>${esc(it.name)}</h3>${l.opt ? `<p class="item__opt">${esc(l.opt)}</p>` : ""}<p class="item__price"><span data-line-sum>${rupee(it.price * l.qty)}</span> · ${rupee(it.price)} each</p></div>
      <div class="item__right">
        <div class="stepper" role="group" aria-label="Quantity of ${esc(it.name)}"><button type="button" data-line-dec aria-label="One less ${esc(it.name)}">−</button><output data-line-qty>${l.qty}</output><button type="button" data-line-inc aria-label="One more ${esc(it.name)}">+</button></div>
        <button type="button" class="textbtn" data-line-remove>Remove</button>
      </div></li>`;
  }
  function renderCartUI() {
    const n = cart.count(), t = cart.totals();
    $$("[data-cart-count]").forEach((c) => { if (c.textContent !== String(n)) { c.textContent = n; if (!reduced) { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); } } });
    $$("[data-open-cart]").forEach((b) => b.setAttribute("aria-label", `Your order, ${n} item${n === 1 ? "" : "s"}, ${rupee(t.sub)}`));
    // order bar (fixed, transform-animated — never affects layout)
    document.body.classList.toggle("has-order", n > 0);
    const ob = $("[data-orderbar]"); ob.classList.toggle("is-on", n > 0); ob.setAttribute("aria-hidden", n ? "false" : "true");
    $("button", ob).tabIndex = n ? 0 : -1;
    $("[data-ob-count]").textContent = n; $("[data-ob-count]").nextSibling.textContent = n === 1 ? " item" : " items"; $("[data-ob-total]").textContent = rupee(t.sub);
    // drawer
    const body = $("[data-cart-body]"), foot = $("[data-cart-foot]");
    $("[data-cart-tools]").hidden = !cart.lines.length;
    $("[data-cart-sum]").textContent = `${n} item${n === 1 ? "" : "s"} in your order`;
    if (!cart.lines.length) {
      body.innerHTML = `<div class="empty"><svg viewBox="0 0 120 112" aria-hidden="true"><circle cx="30" cy="88" r="15"/><circle cx="60" cy="88" r="15"/><circle cx="90" cy="88" r="15"/><circle cx="45" cy="62" r="15"/><circle cx="75" cy="62" r="15"/><circle cx="60" cy="36" r="15"/></svg><h3>Your order is empty</h3><p>Add dishes from the menu and they’ll appear here.</p><a class="btn btn--dark" href="#menu">Browse the menu</a></div>`;
      foot.hidden = true;
    } else {
      foot.hidden = false;
      let list = $("ul.items", body);
      if (!list) { body.innerHTML = `<ul class="items"></ul>`; list = $("ul.items", body); }
      const keys = cart.lines.map((l) => l.k);
      $$(".item", list).forEach((li) => { if (!keys.includes(li.dataset.k)) li.remove(); });
      cart.lines.forEach((l) => {
        let li = list.querySelector(`.item[data-k="${CSS.escape(l.k)}"]`);
        if (!li) { list.insertAdjacentHTML("beforeend", lineHTML(l)); return; }
        $("[data-line-qty]", li).textContent = l.qty; $("[data-line-sum]", li).textContent = rupee(byId[l.id].price * l.qty);
      });
      $("[data-totals]").innerHTML = `<dt>Items</dt><dd>${n}</dd><dt>Subtotal</dt><dd>${rupee(t.sub)}</dd><dt>Delivery</dt><dd>${t.feeKnown ? rupee(t.fee) : "Confirmed by shop"}</dd><dt class="grand">Total</dt><dd class="grand">${rupee(t.total)}${t.feeKnown ? "" : " +"}</dd>`;
      const min = C.delivery.minOrder, short = typeof min === "number" && t.sub < min, go = $("[data-to-details]");
      go.disabled = short; go.innerHTML = short ? `Add ${rupee(min - t.sub)} more to order` : `${DEMO ? "Place demo order" : "Continue to delivery details"} <span aria-hidden="true">→</span>`;
      $("[data-summary]").innerHTML = `<div><span>${n} item${n === 1 ? "" : "s"}</span><span>${rupee(t.sub)}</span></div><div><span>Delivery</span><span>${t.feeKnown ? rupee(t.fee) : "Confirmed by shop"}</span></div><div class="tot"><span>Total</span><span>${rupee(t.total)}${t.feeKnown ? "" : " + delivery"}</span></div>`;
    }
  }

  // little ring that pops from the button — fixed position, transform only
  function pop(btn) {
    if (reduced) return;
    const r = btn.getBoundingClientRect(), d = document.createElement("span");
    d.className = "pop"; d.style.left = r.left + r.width / 2 + "px"; d.style.top = r.top + r.height / 2 + "px";
    document.body.append(d); d.addEventListener("animationend", () => d.remove());
  }

  let lastFocus = null;
  const panel = () => $(".drawer__panel");
  function setStep(step) {
    if (DEMO && step === "details" && window.__demoReset) window.__demoReset();
    panel().dataset.step = step; $("[data-drawer-title]").textContent = step === "cart" ? "Your order" : DEMO ? "Demo order" : "Delivery details";
    if (step === "details") setTimeout(() => $("#co-name").focus(), 50); else panel().focus();
  }
  function openCart() {
    const d = $("[data-drawer]"); lastFocus = document.activeElement; d.hidden = false; setStep("cart");
    document.documentElement.classList.add("is-locked");          // page behind stops scrolling; scrollbar-gutter keeps width stable
    requestAnimationFrame(() => d.classList.add("is-open"));
  }
  function closeCart(silent) {
    const d = $("[data-drawer]"); if (d.hidden) return;
    d.classList.remove("is-open"); document.documentElement.classList.remove("is-locked");
    setTimeout(() => (d.hidden = true), reduced ? 0 : 500);
    if (!silent && lastFocus) lastFocus.focus({ preventScroll: true });
  }
  function trap(box, e) {
    if (e.key !== "Tab") return;
    const f = $$('a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])', box).filter((el) => el.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  }
  const RULES = {
    name: (v) => v.length >= 2 || "Please enter your name.",
    phone: (v) => /^(\+?91[\s-]?)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, "")) || "Enter a valid 10-digit Indian mobile number.",
    house: (v) => v.length >= 2 || "Add your house or flat number.",
    area: (v) => v.length >= 3 || "Add your area or locality.",
    pin: (v) => /^\d{6}$/.test(v) || "PIN code should be 6 digits.",
  };
  function validate(form) {
    let first = null;
    Object.entries(RULES).forEach(([k, rule]) => { const el = form.elements[k], r = rule(el.value.trim());
      if (r === true) el.removeAttribute("aria-invalid"); else { el.setAttribute("aria-invalid", "true"); if (!first) first = { el, msg: r }; } });
    return first;
  }
  function initCart() {
    renderCartUI();
    $$("[data-open-cart]").forEach((b) => b.addEventListener("click", openCart));
    const d = $("[data-drawer]");
    d.addEventListener("click", (e) => {
      if (e.target.closest("[data-close-cart]")) return closeCart();
      if (e.target.closest("[data-to-details]")) return setStep("details");
      if (e.target.closest("[data-back]")) return setStep("cart");
      const li = e.target.closest(".item"); if (!li) return;
      const k = li.dataset.k;
      if (e.target.closest("[data-line-inc]")) cart.changeLine(k, 1);
      else if (e.target.closest("[data-line-dec]")) { cart.changeLine(k, -1); if (!li.isConnected) panel().focus(); }
      else if (e.target.closest("[data-line-remove]")) { cart.removeLine(k); panel().focus(); }
    });
    d.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); trap(panel(), e); });
    // clear all: two taps, so a slip of the finger can't wipe the order
    const ca = $("[data-clear-all]"), cl = $("[data-clear-label]"); let armT = 0;
    const disarm = () => { clearTimeout(armT); ca.classList.remove("is-armed"); cl.textContent = "Clear all"; };
    ca.addEventListener("click", () => {
      if (!ca.classList.contains("is-armed")) { ca.classList.add("is-armed"); cl.textContent = "Tap again to clear"; armT = setTimeout(disarm, 3200); return; }
      disarm(); cart.clear(); toast("Order cleared. Start afresh whenever you like."); panel().focus();
    });
    if (DEMO) {
      // demo mode: the form comes pre-filled with sample details, nothing is saved or sent,
      // and "Place demo order" leads to a clear "no order has been placed" panel
      const form = $("[data-checkout]");
      const sample = { name: "Sample Name", phone: "98XXXXXXXX", house: "Flat 000, Sample Apartments", area: "Sample Area, Indirapuram", pin: "201014" };
      Object.entries(sample).forEach(([k, v]) => { if (form.elements[k]) form.elements[k].value = v; });
      form.elements.phone.removeAttribute("required"); form.elements.phone.setAttribute("inputmode", "text");
      $(".checkout__intro", form).innerHTML = "<strong>Demo form.</strong> Please don’t enter real details. Nothing you type here is saved or sent anywhere.";
      form.querySelector('button[type="submit"]').innerHTML = `Place demo order <span aria-hidden="true">→</span>`;
      const fine = $(".fine", form); if (fine) fine.textContent = "Demo only. No order is placed, nothing is sent to the shop and nothing is paid on this website.";
      const cp = $("[data-copy-order]", form); if (cp) cp.hidden = true;
      const s2 = $('.steps [data-s="details"]'); if (s2) s2.innerHTML = "<b>2</b>Details";
      const done = document.createElement("div"); done.className = "demo-done"; done.style.display = "none";
      done.innerHTML = `<span class="demo-done__tag">Demo only</span><h3 tabindex="-1">No order has been placed.</h3><p>This is a concept website made for a college project. Swadishtam does not take orders through it, nothing is sent to the shop and nothing is paid here.</p><p>To order from the real Swadishtam, use the shop’s own Zomato page.</p><a class="btn btn--red btn--block" href="${ZOMATO}" target="_blank" rel="noopener">Order on Zomato ↗</a><button type="button" class="textbtn" data-back>Back to my order</button>`;
      form.append(done);
      const show = (isDone) => [...form.children].forEach((c) => { c.style.display = c === done ? (isDone ? "" : "none") : (isDone ? "none" : ""); });
      window.__demoReset = () => show(false);
      form.addEventListener("submit", (e) => { e.preventDefault(); show(true); $("h3", done).focus({ preventScroll: true }); form.scrollTop = 0; });
      return;
    }
    const form = $("[data-checkout]"), err = $("[data-co-error]");
    const saved = store.get("sw-addr", {}); Object.entries(saved).forEach(([k, v]) => { if (form.elements[k]) form.elements[k].value = v; });
    form.elements.pin.addEventListener("input", (e) => (e.target.value = e.target.value.replace(/\D/g, "").slice(0, 6)));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!cart.lines.length) { err.textContent = "Your order is empty."; return; }
      const bad = validate(form); if (bad) { err.textContent = bad.msg; bad.el.focus(); return; }
      err.textContent = "";
      const keep = {}; ["name", "phone", "house", "area", "landmark", "pin"].forEach((k) => (keep[k] = form.elements[k].value.trim())); store.set("sw-addr", keep);
      const url = wa(cart.message(form)); const w = window.open(url, "_blank", "noopener"); if (!w) location.href = url;
      toast("WhatsApp is open. Press send. Your order is confirmed once Swadishtam replies.");
    });
    $("[data-copy-order]").addEventListener("click", async () => {
      const bad = validate(form); if (bad) { err.textContent = bad.msg; bad.el.focus(); return; }
      try { await navigator.clipboard.writeText(cart.message(form)); toast("Order copied"); } catch { toast("Couldn’t copy. Please use the WhatsApp button."); }
    });
  }

  /* ---------------- clipboard helper ---------------- */
  async function copyText(text, okMsg) {
    try { await navigator.clipboard.writeText(text); toast(okMsg); }
    catch { const t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; document.body.append(t); t.select();
      try { document.execCommand("copy"); toast(okMsg); } catch { toast("Couldn’t copy. Please select the text instead."); } t.remove(); }
  }

  /* ---------------- mithai: the shop's gift boxes as a deck of prints ---------------- */
  function initDeck() {
    const root = $("[data-deck]"), B = C.mithaiBoxes; if (!root || !B || !B.length) return;
    const stage = $("[data-deck-stage]", root), w = (src) => src.match(/-(\d+)\.webp/)[1];
    stage.innerHTML = B.map((b) => `<figure class="deck__card"><img src="${b.src}" srcset="${b.srcSm} ${w(b.srcSm)}w, ${b.src} ${w(b.src)}w" sizes="(max-width: 900px) 86vw, 46vw" width="${b.w}" height="${b.h}" loading="lazy" decoding="async" draggable="false" alt="A box of ${esc(b.name.toLowerCase())}, photographed at Swadishtam"></figure>`).join("");
    const cards = $$(".deck__card", stage), animate = gsap && !reduced;
    let order = cards.map((_, i) => i), busy = false;
    const ROT = [-3, 6, -8];
    const pose = (d) => ({ x: d * 34, y: d * -24, rotate: ROT[d % 3], scale: 1 - d * 0.05, opacity: 1 });
    const caption = () => { const i = order[0], b = B[i];
      $("[data-deck-no]").textContent = `${String(i + 1).padStart(2, "0")} / ${String(B.length).padStart(2, "0")}`;
      $("[data-deck-name]").textContent = b.name; $("[data-deck-note]").textContent = b.note; };
    const layout = (anim, skip) => {
      order.forEach((ci, d) => { const c = cards[ci]; if (c === skip) return;
        c.style.zIndex = String(10 - d); c.setAttribute("aria-hidden", d ? "true" : "false");
        const p = pose(d);
        if (animate && anim) gsap.to(c, { ...p, rotateX: 0, rotateY: 0, duration: 0.9, ease: "expo.out", overwrite: true });
        else if (gsap) gsap.set(c, p);
        else c.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.rotate}deg) scale(${p.scale})`; });
      caption();
    };
    const next = (dir = 1) => {
      if (busy) return; const top = cards[order[0]]; order.push(order.shift());
      if (!animate) return layout(false);
      busy = true; layout(true, top);
      gsap.to(top, { x: dir * stage.offsetWidth * 0.7, y: -30, rotate: dir * 24, duration: 0.38, ease: "power2.in", overwrite: true,
        onComplete: () => { top.style.zIndex = "0"; top.setAttribute("aria-hidden", "true"); gsap.to(top, { ...pose(order.length - 1), duration: 0.8, ease: "expo.out" }); setTimeout(() => (busy = false), 250); } });
    };
    const prev = () => {
      if (busy) return; order.unshift(order.pop()); const top = cards[order[0]];
      if (!animate) return layout(false);
      busy = true; layout(true, top); top.style.zIndex = "20"; top.setAttribute("aria-hidden", "false");
      gsap.fromTo(top, { x: -stage.offsetWidth * 0.7, y: -30, rotate: -24 }, { ...pose(0), duration: 0.8, ease: "expo.out", overwrite: true, onComplete: () => { top.style.zIndex = "10"; busy = false; } });
    };
    $("[data-deck-next]", root).addEventListener("click", () => next(1));
    $("[data-deck-prev]", root).addEventListener("click", prev);
    stage.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { e.preventDefault(); next(1); } if (e.key === "ArrowLeft") { e.preventDefault(); prev(); } });

    // drag / swipe the top box; it stays still on hover. Vertical touch still scrolls the page (touch-action: pan-y)
    let sx = 0, dx = 0, down = false, id = null;
    stage.addEventListener("pointerdown", (e) => { if (busy || (e.pointerType === "mouse" && e.button !== 0)) return;
      down = true; sx = e.clientX; dx = 0; id = e.pointerId; stage.classList.add("is-drag");
      if (e.pointerType === "mouse") stage.setPointerCapture(id); });
    stage.addEventListener("pointermove", (e) => {
      if (down && e.pointerId === id) { dx = e.clientX - sx; const top = cards[order[0]];
        if (gsap) gsap.set(top, { x: dx, y: -Math.abs(dx) * 0.08, rotate: dx * 0.06 }); return; }
    });
    const up = (e) => { if (!down || e.pointerId !== id) return; down = false; stage.classList.remove("is-drag");
      if (Math.abs(dx) > 90) next(Math.sign(dx)); else layout(true); };
    stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);

    layout(false);
    if (animate && window.ScrollTrigger) gsap.from(cards, { y: 120, rotate: (i) => (i - 1) * 14, opacity: 0, duration: 1.3, stagger: 0.12, ease: "expo.out", clearProps: "opacity", scrollTrigger: { trigger: stage, start: "top 80%" }, onComplete: () => layout(true) });
  }

  /* ---------------- word of mouth: ratings roll up, reviews print like bills ---------------- */
  const ICON = {
    google: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    zomato: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 7h16l-1.5 12h-13zM9 7a3 3 0 0 1 6 0"/></svg>',
    magicpin: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/></svg>',
  };
  function initPraise() {
    const R = C.ratings; if (!R || !$("[data-scores]")) return;
    const animate = gsap && !reduced;
    const odo = (txt) => txt.split("").map((ch) => ch === "." ? `<span class="odo__dot">.</span>` :
      `<span class="odo__d"><span class="odo__s" style="transform: translateY(calc(var(--p, ${10 + +ch}) * -1em))">${Array.from({ length: 20 }, (_, k) => `<span>${k % 10}</span>`).join("")}</span></span>`).join("");
    $("[data-scores]").innerHTML = R.list.map((r) => `<article class="score">
        <p class="score__src">${ICON[r.id] || ""}${esc(r.name)}</p>
        <p class="score__num" aria-label="${r.score.toFixed(1)} out of 5"><span class="odo" aria-hidden="true">${odo(r.score.toFixed(1))}</span><span class="score__of" aria-hidden="true">/ 5</span></p>
        <span class="score__stars" style="--fill:${animate ? 0 : r.score / 5}" aria-hidden="true">★★★★★</span>
        <p class="score__count"><b data-cnt="${r.count}">${animate ? 0 : r.count}</b> ${esc(r.unit)}</p>
        <a class="score__link" href="${esc(r.url)}" target="_blank" rel="noopener">See on ${esc(r.name)} ↗</a>
      </article>`).join("");
    $("[data-asof]").textContent = `Ratings as shown on each platform on ${R.checked}. Tap a platform to read every review.`;
    const total = R.list.reduce((s, r) => s + r.count, 0), tot = $("[data-total]");
    tot.textContent = animate ? 0 : total;
    const max = Math.max(...R.mentions.map((m) => m[1])), min = Math.min(...R.mentions.map((m) => m[1]));
    $("[data-mentions]").innerHTML = R.mentions.map(([n, c], k) => `<li style="--v:${(c / max).toFixed(3)};--k:${k}"><span>${esc(n)}</span><span class="m-bar" aria-hidden="true"><i></i></span><b aria-label="mentioned in ${c} reviews">${c}</b></li>`).join("");
    const ment = $(".mentions"); if (reduced) ment.classList.add("is-in");
    else new IntersectionObserver((es, ob) => es.forEach((e) => { if (e.isIntersecting) { ob.disconnect(); ment.classList.add("is-in"); } }), { threshold: 0.3 }).observe(ment);
    if (animate) {
      $$(".odo__s").forEach((s) => s.style.setProperty("--p", 0));
      const run = () => {
        $$(".score").forEach((card, k) => {
          const r = R.list[k], delay = k * 0.18;
          $$(".odo__s", card).forEach((s, j) => { const d = +r.score.toFixed(1).replace(".", "")[j];
            gsap.to(s, { "--p": 10 + d, duration: 2.2 + j * 0.5, delay, ease: "power3.out" }); });
          gsap.to($(".score__stars", card), { "--fill": r.score / 5, duration: 2, delay: delay + 0.3, ease: "power2.out" });
          const b = $("[data-cnt]", card), o = { v: 0 };
          gsap.to(o, { v: r.count, duration: 2.4, delay, ease: "power2.out", onUpdate: () => (b.textContent = Math.round(o.v)) });
        });
        const o = { v: 0 }; gsap.to(o, { v: total, duration: 2.8, ease: "power2.out", onUpdate: () => (tot.textContent = Math.round(o.v)) });
      };
      new IntersectionObserver((es, ob) => es.forEach((e) => { if (e.isIntersecting) { ob.disconnect(); run(); } }), { threshold: 0.35 }).observe($("[data-scores]"));
    }
    initPrinter();
  }

  function initPrinter() {
    const rev = C.reviews, out = $("[data-out]"); if (!rev || !rev.length || !out) return;
    const animate = gsap && !reduced, pile = $("[data-pile]"), led = $("[data-led]"), no = $("[data-print-no]"), btn = $("[data-print-next]");
    let i = 0, busy = false;
    const row = (a, b) => `<p class="r-row"><span>${esc(a)}</span><i></i><span>${esc(b)}</span></p>`;
    const ph = C.contact.phones[0].display;
    const html = (r, k) => `<article class="receipt" aria-label="Review ${k + 1} of ${rev.length}: ${r.stars} out of 5 stars from ${esc(r.name)}, ${esc(r.source)}, ${esc(r.when)}"><div class="receipt__paper">
      <img class="r-logo" src="assets/icons/logo-badge.png" width="46" height="46" alt="">
      <p class="r-c r-shop">SWADISHTAM</p>
      <p class="r-c r-sm">SWEETS · SNACKS · BAKERY</p>
      <p class="r-c r-sm">GF 06, G.C. SHOPICS, MALL ROAD<br>AHINSA KHAND 2, INDIRAPURAM${DEMO ? "" : "<br>PH: " + esc(ph)}</p>
      <hr class="r-hr r-hr--d">
      <p class="r-c r-title">GUEST REVIEW</p>
      <hr class="r-hr">
      ${row("BILL NO", "GR-" + String(k + 1).padStart(3, "0"))}
      ${row("GUEST", r.name.toUpperCase())}
      ${row("VIA", r.source.toUpperCase())}
      ${row("WHEN", r.when.toUpperCase())}
      <hr class="r-hr">
      <p class="r-row"><span>RATING</span><i></i><span class="r-stars" aria-hidden="true">${"★".repeat(r.stars)}<s>${"★".repeat(5 - r.stars)}</s></span></p>
      <hr class="r-hr">
      <p class="r-quote">“${esc(r.quote)}”</p>
      <hr class="r-hr">
      <p class="r-th"><span>ITEM</span><span>NOTE</span></p>
      ${r.items.map(([a, b]) => row(a, b)).join("")}
      <hr class="r-hr">
      <p class="r-row r-total"><span>TOTAL RATING</span><i></i><span>${r.stars}.0/5</span></p>
      <hr class="r-hr r-hr--d">
      <div class="r-bar" aria-hidden="true"></div>
      <p class="r-c r-sm">THANK YOU · <span lang="hi">धन्यवाद</span><br>VISIT AGAIN!</p>
    </div></article>`;
    const print = (k, instant) => {
      out.innerHTML = html(rev[k], k); no.textContent = `${k + 1} / ${rev.length}`;
      const r = $(".receipt", out);
      if (!animate || instant) return;
      busy = true; led.classList.add("is-on");
      gsap.fromTo(r, { yPercent: 101 }, { yPercent: 0, duration: 2.4, ease: "steps(48)", onComplete: () => { led.classList.remove("is-on"); busy = false; } });
    };
    btn.addEventListener("click", () => {
      if (busy) return;
      const cur = $(".receipt", out); i = (i + 1) % rev.length;
      if (!animate || !cur) return print(i);
      busy = true;
      if (pile && getComputedStyle(pile).display !== "none") {
        const c = cur.cloneNode(true); c.removeAttribute("aria-label"); c.setAttribute("aria-hidden", "true"); c.classList.add("is-torn"); pile.append(c);
        const rot = gsap.utils.random(-12, 10);
        gsap.fromTo(c, { opacity: 0, x: -170, y: -90, rotate: rot + 22, scale: 0.72 }, { opacity: 1, x: gsap.utils.random(-14, 16), y: gsap.utils.random(-8, 30), rotate: rot, scale: 0.62, duration: 0.9, delay: 0.25, ease: "expo.out" });
        while (pile.children.length > 3) pile.firstElementChild.remove();
      }
      cur.classList.add("is-torn");
      gsap.to(cur, { rotate: 9, x: 80, y: -120, opacity: 0, duration: 0.5, ease: "power2.in", onComplete: () => print(i) });
    });
    print(0, true);
    if (animate) {
      gsap.set($(".receipt", out), { yPercent: 101 });
      new IntersectionObserver((es, ob) => es.forEach((e) => { if (e.isIntersecting) { ob.disconnect(); print(0); } }), { threshold: 0.3 }).observe($("[data-printer]"));
    }
  }

  /* ---------------- visit: copy the address, and how far you are from the shop ---------------- */
  function initVisit() {
    $("[data-copy-address]").addEventListener("click", () => copyText(`Swadishtam, ${C.location.line1}, ${C.location.line2}, ${C.location.city}`, "Address copied"));
    // distance from the visitor, straight line, from the Google Maps pin
    const L = C.location, dist = $("[data-dist]"), loc = $("[data-locate]");
    const hav = (a, b, c, d) => { const R = 6371, r = Math.PI / 180, x = (c - a) * r, y = (d - b) * r;
      const h = Math.sin(x / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(y / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
    loc.addEventListener("click", () => {
      if (!navigator.geolocation) { dist.textContent = "This browser can’t share your location. Use Get directions instead."; return; }
      loc.disabled = true; loc.parentElement.classList.add("is-busy"); dist.textContent = "Finding you…";
      navigator.geolocation.getCurrentPosition((p) => {
        loc.disabled = false; loc.parentElement.classList.remove("is-busy"); loc.textContent = "Measure again"; const km = hav(p.coords.latitude, p.coords.longitude, L.lat, L.lng);
        const txt = km < 1 ? `${Math.round(km * 1000 / 10) * 10} m` : `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
        dist.innerHTML = `<b>${txt} away</b>In a straight line from you. The road route is a little longer.`;
      }, (err) => {
        loc.disabled = false; loc.parentElement.classList.remove("is-busy");
        dist.textContent = err.code === 1 ? "Location access was declined. Use Get directions instead." : "Couldn’t find your location just now. Try again, or use Get directions.";
      }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
    });

  }

  /* ---------------- licence: the FSSAI number, decoded ---------------- */
  function initDecode() {
    const num = C.business.fssai, box = $("[data-decode-num]"); if (!box) return;
    const G = [
      { len: 1, tag: "Type", k: "Digit 1", v: "Licence type", d: "Shows whether the number is an FSSAI licence or a basic registration." },
      { len: 2, tag: "State", k: "Digits 2–3", v: "State code", d: "The state or union territory that issued it." },
      { len: 2, tag: "Year", k: "Digits 4–5", v: "Year of issue", d: "The year the licence or registration was granted." },
      { len: 3, tag: "Office", k: "Digits 6–8", v: "Issuing office", d: "The code of the food-safety office that issued it." },
      { len: 6, tag: "Business no.", k: "Digits 9–14", v: "Business number", d: "The business’s own number, unique to each food business." },
    ];
    let at = 0;
    box.innerHTML = G.map((g, k) => { const part = num.slice(at, at + g.len); at += g.len;
      return `<button type="button" class="dg" data-g="${k}" aria-pressed="false" aria-label="${g.k}, ${g.v}: ${part.split("").join(" ")}">
        <span class="dg__digits" aria-hidden="true">${part.split("").map((d) => `<span data-d="${d}">${d}</span>`).join("")}</span>
        <span class="dg__rule" aria-hidden="true"><i></i></span>
        <span class="dg__tag" aria-hidden="true"><b>0${k + 1}</b><span>${g.tag}</span></span></button>`; }).join("");
    const btns = $$(".dg", box), CYCLE = 4200; let cur = 0, auto = !reduced, t = 0;
    box.style.setProperty("--cycle", `${CYCLE}ms`);
    const set = (k, isAuto) => {
      cur = k; const g = G[k];
      btns.forEach((b, j) => { b.classList.toggle("is-on", j === k); b.classList.toggle("is-auto", j === k && !!isAuto); b.setAttribute("aria-pressed", j === k ? "true" : "false"); });
      $("[data-read-k]").textContent = g.k; $("[data-read-v]").textContent = g.v; $("[data-read-d]").textContent = g.d;
    };
    const loop = () => { clearTimeout(t); if (!auto) return; t = setTimeout(() => { set((cur + 1) % G.length, true); loop(); }, CYCLE); };
    box.addEventListener("click", (e) => { const b = e.target.closest(".dg"); if (!b) return; auto = false; clearTimeout(t); set(+b.dataset.g); });
    btns.forEach((b) => { b.addEventListener("mouseenter", () => { if (fine) { auto = false; clearTimeout(t); set(+b.dataset.g); } }); });
    set(0, false);
    // digits decrypt into place the first time they're seen, then the parts take turns
    const digits = $$("[data-d]", box);
    new IntersectionObserver((es, ob) => es.forEach((e) => { if (!e.isIntersecting) return; ob.disconnect();
      if (reduced) return;
      digits.forEach((s, k) => { let n = 0; const max = 6 + k; const it = setInterval(() => { s.textContent = n >= max ? s.dataset.d : (Math.random() * 10) | 0; if (++n > max) clearInterval(it); }, 55); });
      setTimeout(() => { if (auto) { set(0, true); loop(); } }, 1200);
    }), { threshold: 0.5 }).observe(box);
    const cbtn = $("[data-copy-fssai]"), clabel = $("[data-copy-label]", cbtn); let ct = 0;
    cbtn.addEventListener("click", async () => {
      await copyText(num, "FSSAI number copied");
      cbtn.classList.add("is-done"); clabel.textContent = "Copied";
      clearTimeout(ct); ct = setTimeout(() => { cbtn.classList.remove("is-done"); clabel.textContent = "Copy number"; }, 1800);
    });
  }

  /* ---------------- footer: awning, swinging marigold toran, a signboard lit while the shop is open ---------------- */
  function initFooter() {
    const H = C.hours, o = toMin(H.open), c = toMin(H.close), sign = $("[data-sign]");
    $("[data-f-ph]").innerHTML = DEMO ? `<small>Designed by</small><span>Rashita Arora</span>` : `<small>Ph.</small>` + C.contact.phones.map((p) => `<a href="tel:${p.tel}">${esc(p.display)}</a>`).join("");
    // lights: on while the shop is open
    let open = false, seen = reduced;
    const apply = () => { sign.classList.toggle("is-lit", open && seen); };
    const tick = () => {
      const t = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date());
      const { min, day } = nowIST(); const now = H.days.includes(day) && min >= o && min < c;
      $("[data-clock]").textContent = t.toUpperCase();
      $("[data-clock-status]").textContent = now ? `Open now, closes ${fmt(c)}` : `Closed now, opens ${fmt(o)}`;
      $("[data-f-pulse]").classList.toggle("is-open", now);
      if (now !== open) { open = now; apply(true); }
    };
    tick(); apply(false); setInterval(tick, 30000);
    new IntersectionObserver((es, ob) => es.forEach((e) => { if (!e.isIntersecting) return; ob.disconnect(); seen = true; apply(true); }), { threshold: 0.4 }).observe(sign);
    initToran();
  }

  // marigold strands that hang from the awning and swing when you scroll
  function initToran() {
    const box = $("[data-toran]"); if (!box) return;
    const flower = (cy, tone) => {
      let petals = ""; for (let a = 0; a < 10; a++) { const r = (a / 10) * Math.PI * 2; petals += `<circle cx="${(13 + Math.cos(r) * 7.6).toFixed(1)}" cy="${(cy + Math.sin(r) * 7.6).toFixed(1)}" r="4.3" fill="url(#tg-${tone}-d)"/>`; }
      let inner = ""; for (let a = 0; a < 7; a++) { const r = (a / 7) * Math.PI * 2 + 0.4; inner += `<circle cx="${(13 + Math.cos(r) * 4).toFixed(1)}" cy="${(cy + Math.sin(r) * 4).toFixed(1)}" r="3.4" fill="url(#tg-${tone})"/>`; }
      return `<circle cx="13" cy="${cy}" r="10.6" fill="url(#tg-${tone})"/>${petals}${inner}<circle cx="13" cy="${cy}" r="2.6" fill="url(#tg-${tone}-d)"/>`;
    };
    const leaf = (y) => `<path d="M13 ${y} C21 ${y + 9} 20 ${y + 26} 13 ${y + 40} C6 ${y + 26} 5 ${y + 9} 13 ${y}Z" fill="url(#tg-leaf)"/><path d="M13 ${y + 2} V${y + 37}" stroke="#2f5a1c" stroke-width=".8" opacity=".6"/>`;
    const strand = (n, k) => {
      let s = "", y = 12; for (let i = 0; i < n; i++) { s += flower(y, (i + k) % 3 === 1 ? "y" : "o"); y += 20.5; }
      const end = k % 2 && n > 2 ? leaf(y - 4) : `<circle cx="13" cy="${y + 2}" r="6" fill="url(#tg-y)"/><path d="M9 ${y + 6} L13 ${y + 22} L17 ${y + 6}Z" fill="#b1271a"/>`;
      return `<svg viewBox="0 0 26 ${y + 44}" width="26" height="${y + 44}" aria-hidden="true"><path d="M13 0 V${y}" stroke="#7a5230" stroke-width="1.2"/>${s}${end}</svg>`;
    };
    const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
      <radialGradient id="tg-o" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffc25a"/><stop offset=".55" stop-color="#f6871c"/><stop offset="1" stop-color="#c9560c"/></radialGradient>
      <radialGradient id="tg-o-d" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#f59a2c"/><stop offset="1" stop-color="#b44a08"/></radialGradient>
      <radialGradient id="tg-y" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff0a0"/><stop offset=".55" stop-color="#f7c22a"/><stop offset="1" stop-color="#d1900c"/></radialGradient>
      <radialGradient id="tg-y-d" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#f3b623"/><stop offset="1" stop-color="#b57709"/></radialGradient>
      <linearGradient id="tg-leaf" x1="0" x2="1"><stop offset="0" stop-color="#6fa53f"/><stop offset=".5" stop-color="#4b8a2a"/><stop offset="1" stop-color="#2f6619"/></linearGradient></defs></svg>`;
    let strands = [], sig = "";
    const build = () => {
      const w = box.clientWidth, gap = innerWidth < 700 ? 62 : 84, n = Math.max(5, Math.floor(w / gap));
      const sr = $("[data-sign]").getBoundingClientRect(), br = box.getBoundingClientRect();
      const key = `${n}|${Math.round(sr.left)}|${Math.round(sr.right)}`; if (key === sig) return; sig = key;
      box.innerHTML = defs + Array.from({ length: n }, (_, k) => {
        const x = br.left + ((k + 0.5) / n) * w, over = x > sr.left - 18 && x < sr.right + 18;
        // over the board: short drops that clear it; beside it: long strands
        const small = innerWidth < 700, len = over ? (small ? 1 + (k % 2) : 2 + (k % 2)) : (small ? 4 : [6, 7, 5][k % 3]);
        return `<div class="toran__s" style="left:${((k + 0.5) / n * 100).toFixed(3)}%">${strand(len, k)}</div>`;
      }).join("");
      strands = $$(".toran__s", box).map((el, k) => ({ el, a: 0, v: 0, ph: k * 0.9 }));
    };
    build(); addEventListener("resize", build);
    const foot = $(".footer"), aw = $(".footer__awning");
    const stuck = () => foot.classList.toggle("is-stuck", foot.getBoundingClientRect().top < -2 && getComputedStyle(aw).position === "sticky");
    addEventListener("scroll", stuck, { passive: true }); addEventListener("resize", stuck); stuck();
    if (reduced) return;
    // a damped spring per strand, pushed by scroll speed, plus a gentle breeze
    let vel = 0, lastY = scrollY, lastT = performance.now(), raf = 0, live = false;
    addEventListener("scroll", () => { const t = performance.now(), dt = Math.max(16, t - lastT); vel = vel * 0.6 + ((scrollY - lastY) / dt) * 0.4; lastY = scrollY; lastT = t; }, { passive: true });
    const step = (t) => {
      raf = 0; if (!live) return;
      vel *= 0.92;
      strands.forEach((s) => {
        const target = Math.max(-16, Math.min(16, -vel * 9)) + Math.sin(t / 900 + s.ph) * 1.8;
        s.v += (target - s.a) * 0.06; s.v *= 0.86; s.a += s.v;
        s.el.style.transform = `rotate(${s.a.toFixed(2)}deg)`;
      });
      raf = requestAnimationFrame(step);
    };
    new IntersectionObserver((es) => es.forEach((e) => { live = e.isIntersecting; if (live && !raf) raf = requestAnimationFrame(step); }), { rootMargin: "100px" }).observe($(".footer"));
  }

  /* ---------------- no selecting or dragging text/images (form fields excepted) ---------------- */
  function initNoSelect() {
    const field = (t) => t && t.closest && t.closest("input, textarea, select, [contenteditable='true']");
    document.addEventListener("selectstart", (e) => { if (!field(e.target)) e.preventDefault(); });
    document.addEventListener("dragstart", (e) => { if (!field(e.target)) e.preventDefault(); });
  }

  /* ---------------- cursor: a circle that follows the pointer ---------------- */
  function initCursor() {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const ring = document.createElement("div"); ring.className = "cursor"; ring.setAttribute("aria-hidden", "true"); document.body.append(ring);
    let x = -100, y = -100, cx = x, cy = y, raf = 0;
    const step = () => {
      cx += (x - cx) * (reduced ? 1 : 0.14); cy += (y - cy) * (reduced ? 1 : 0.14);   // trails a little behind the pointer
      ring.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.2 ? requestAnimationFrame(step) : 0;
    };
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX; y = e.clientY;
      if (!ring.classList.contains("is-on")) { cx = x; cy = y; ring.classList.add("is-on"); }
      if (!raf) raf = requestAnimationFrame(step);
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", () => ring.classList.remove("is-on"));
    addEventListener("blur", () => ring.classList.remove("is-on"));
  }

  /* ---------------- section motion (transform/opacity only) ---------------- */
  function initMotion() {
    if (!gsap || reduced) return;
    // the table opens out to full width as you reach it, then the menu card is set down on it:
    // it arrives lifted and slightly turned, and settles flat as you scroll, its shadow tightening onto the wood
    gsap.fromTo("[data-table]", { "--tin": () => (innerWidth < 700 ? "3%" : "6%"), "--trad": "44px" }, { "--tin": "0%", "--trad": "0px", ease: "none", scrollTrigger: { trigger: ".menu", start: "top bottom", end: "top 20%", scrub: true, invalidateOnRefresh: true } });
    const mp = $("[data-mplace]");
    if (mp) {
      // The card's settle is animated on the card and its shadow only. Driving a CSS variable on the whole
      // .mplace made the browser re-style every dish row on every scroll frame, which stalled phones and tablets.
      const cv = $(".mcover", mp), sh = $(".mplace__shadow", mp);
      mp.classList.add("is-moving"); sh.style.setProperty("--lift", 1);
      gsap.set(cv, { y: -46, rotationX: -9, rotation: -1.6, scale: 1.045, transformOrigin: "50% 0" });
      gsap.timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: { trigger: mp, start: "top 98%", end: "top 28%", scrub: 0.9, onLeave: () => mp.classList.remove("is-moving"), onEnterBack: () => mp.classList.add("is-moving") } })
        .to(cv, { y: 0, rotationX: 0, rotation: 0, scale: 1 }, 0)
        .to(sh, { "--lift": 0 }, 0);
    }
    gsap.from(".mithai__en, .mithai__hi", { yPercent: 60, opacity: 0, stagger: 0.12, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".mithai", start: "top 70%" } });
    gsap.to(".mithai__ghost", { xPercent: -18, ease: "none", scrollTrigger: { trigger: ".mithai", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.from(".praise h2, .praise__lede", { y: 40, opacity: 0, duration: 1.2, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: ".praise", start: "top 75%" } });
    gsap.from(".score", { y: 50, opacity: 0, duration: 1.1, stagger: 0.12, ease: "expo.out", clearProps: "transform,opacity", scrollTrigger: { trigger: ".scores", start: "top 85%" } });
    gsap.from(".visit h2", { y: 40, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".visit", start: "top 75%" } });
    // shopfront: the frame opens out from an inset as it scrolls in, the photo drifts inside it
    gsap.fromTo(".visit__frame", { clipPath: "inset(14% 10% 14% 10% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)", ease: "none", scrollTrigger: { trigger: ".visit__photo", start: "top 90%", end: "center 55%", scrub: true } });
    gsap.fromTo(".visit__frame img", { scale: 1.3, yPercent: -6 }, { scale: 1.05, yPercent: 6, ease: "none", scrollTrigger: { trigger: ".visit__photo", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.from(".visit__photo .photo-pin", { y: 24, opacity: 0, duration: 1, ease: "expo.out", clearProps: "transform,opacity", scrollTrigger: { trigger: ".visit__photo", start: "top 60%" } });
    gsap.from(".licence h2, .licence__lede", { y: 36, opacity: 0, duration: 1.1, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: ".licence", start: "top 80%" } });
    // the awning unrolls as the footer arrives
    gsap.from(".sign__placards li, .sign__ph", { x: -16, opacity: 0, stagger: 0.06, duration: 0.9, ease: "expo.out", clearProps: "transform,opacity", scrollTrigger: { trigger: ".sign", start: "top 85%" } });
    gsap.from(".footer__cloth", { scaleY: 0.08, duration: 1.4, ease: "elastic.out(1, .55)", scrollTrigger: { trigger: ".footer", start: "top 92%" } });
    if (fine) $$(".magnetic").forEach((b) => {
      const x = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3" }), y = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3" });
      b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.3); y((e.clientY - r.top - r.height / 2) * 0.4); });
      b.addEventListener("pointerleave", () => { x(0); y(0); });
    });
    addEventListener("load", () => window.ScrollTrigger.refresh(), { once: true });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    // each part runs on its own, so one failure can never leave the page stuck behind the loader
    const safe = (fn) => { try { fn(); } catch (err) { console.error(err); } };
    [renderStatic, initHours, initNav, initMenu, initCart, initStatement, initPlates,
     initDeck, initPraise, initVisit, initDecode, initFooter, initCursor, initNoSelect].forEach(safe);
    safe(() => initLoader(() => { safe(initHero); safe(initMotion); }));
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", boot) : boot();
})();
