/* Builds the page from content.js and runs the animations. */
(() => {
  "use strict";
  const S = window.SITE;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  const projects = new Map();
  S.categories.forEach((c) => c.projects.forEach((p) => projects.set(p.id, p)));
  const imgSrc = (id, name, small) => `images/work/${id}/${name}${small ? "-sm" : ""}.webp`;
  const workCount = (c) => c.projects.reduce((n, p) => n + p.images.length, 0);

  // Body scroll is locked while the menu, a full-screen panel or the lightbox is open.
  const syncLock = () => document.body.classList.toggle("locked", $$("#menu, .viewer, #lightbox").some((n) => !n.hidden));

  /* ---------- Render ---------- */
  function tile(p, i, caption) {
    const b = el("button", "tile");
    b.type = "button";
    b.dataset.p = p.id;
    b.dataset.i = i;
    b.setAttribute("aria-label", `Open ${p.title} — image ${i + 1} of ${p.images.length}`);
    const img = el("img");
    img.loading = "lazy";
    img.decoding = "async";
    img.alt = `${p.title} — ${p.type}`;
    img.addEventListener("load", () => img.classList.add("is-loaded"), { once: true });
    img.src = imgSrc(p.id, p.images[i], true);
    if (img.complete) img.classList.add("is-loaded");
    b.append(img);
    if (caption) b.append(el("span", "tile__cap", `<small>${esc(p.type)}</small>${esc(p.title)}`));
    return b;
  }

  // Pieces shown in a tab: curated `c.featured` picks, or 1st image of every project as fallback.
  const FEATURED = 3;
  function featured(c) {
    if (c.featured) {
      return c.featured.map((f) => {
        const item = typeof f === "string" ? { pick: f } : f;
        const [pid, name] = item.pick.split("/");
        const p = projects.get(pid);
        const i = p ? p.images.indexOf(name) : -1;
        return p && i >= 0 ? { p, i, pos: item.pos, fit: item.fit } : null;
      }).filter(Boolean).slice(0, FEATURED);
    }
    const out = [];
    for (let k = 0; out.length < FEATURED; k++) {
      const row = c.projects.filter((p) => k < p.images.length).map((p) => ({ p, i: k }));
      if (!row.length) break;
      out.push(...row.slice(0, FEATURED - out.length));
    }
    return out;
  }

  function render() {
    $("#heroLead").textContent = S.tagline;
    $("#badgeText").textContent = `${S.role} ✦ Since ${S.since} ✦ `;

    const words = S.categories.map((c) => `<span>${esc(c.title)} <i>✦</i></span>`).join("");
    $("#marquee").innerHTML = words + words;

    $("#aboutHello").innerHTML = S.hello.map((t) => `<p>${esc(t)}</p>`).join("");
    $("#eduText").innerHTML = `${esc(S.education.years)}<br>${esc(S.education.school)}<br>${esc(S.education.major)}`;
    $("#expertise").innerHTML = S.expertise.map((a) => `<li>${esc(a)}</li>`).join("");
    $("#tools").innerHTML = S.tools.map((t) => `<li><b>${esc(t.short)}</b>${esc(t.name)}</li>`).join("");

    $("#tabs").innerHTML = S.categories.map((c) =>
      `<button class="tab" type="button" role="tab" id="tab-${c.id}" aria-controls="workPanel" aria-selected="false" tabindex="-1">${esc(c.title)}<sup>${workCount(c)}</sup></button>`).join("");

    $(".exp__since").innerHTML = `Since ${esc(S.since)}: from creative agencies to <span class="nowrap">e-commerce</span>, media and streaming.`;
    // --r = grid row: desktop items span 2 rows, one row apart, so left/right entries interlock.
    // The dot stays outside the reveal wrapper so it never drifts off the line.
    $("#expList").innerHTML = S.experience.map((e, k) =>
      `<li style="--r:${k + 1}"><span class="exp__dot" aria-hidden="true"></span><div data-reveal><p class="exp__years">${esc(e.years)}</p><p class="exp__company">${esc(e.company)}</p><p class="exp__role">${esc(e.role)}</p></div></li>`).join("");

    const c = S.contact;
    const row = (label, value, href, attrs = "") => `<li data-reveal><a href="${esc(href)}" ${attrs}><small>${label}</small><span>${esc(value)}</span><em>Copied</em></a></li>`;
    const ext = 'target="_blank" rel="noopener"';
    $("#contactList").innerHTML = row("Email", c.email, `mailto:${c.email}`, "data-copy")
      + row("Phone", c.phone, c.phoneLink, 'data-phone aria-haspopup="dialog"')
      + row("Facebook", c.facebook.handle, c.facebook.url, ext)
      + row("Instagram", c.instagram.handle, c.instagram.url, ext);
    $("#sheetTitle").textContent = c.phone;
    $("#sheetCall").href = c.phoneLink;
    $("#sheetZalo").href = c.zaloLink;
    $("#footerName").textContent = `© ${new Date().getFullYear()} ${S.name} · phambichngoc.cv`;
  }

  /* ---------- Side-scrolling row with "more this way" chevrons (.scrollhint > scroller + .more buttons).
     Sides judged by the first/last item, not scrollWidth (the scroller padding alone can overflow a few px).
     Returns the updater: call it after the items change. ---------- */
  function scrollHint(wrap) {
    const sc = wrap.firstElementChild;
    const update = () => {
      const a = sc.firstElementChild, z = sc.lastElementChild;
      if (!a) return;
      const box = sc.getBoundingClientRect();
      wrap.classList.toggle("can-prev", a.getBoundingClientRect().left < box.left - 1);
      wrap.classList.toggle("can-next", z.getBoundingClientRect().right > box.right + 1);
    };
    sc.addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    document.fonts.ready.then(update); // tab widths change once Oswald has loaded
    $$(".more", wrap).forEach((b) => b.addEventListener("click", () =>
      sc.scrollBy({ left: b.dataset.dir * sc.clientWidth * 0.6, behavior: reduceMotion ? "auto" : "smooth" })));
    return update;
  }

  /* ---------- Work tabs ---------- */
  let currentCat = 0;
  function workTabs() {
    const bar = $("#tabs"), tabs = $$(".tab", bar), grid = $("#workGrid"), panel = $("#workPanel"), seeAll = $("#seeAll");
    const tabsHint = scrollHint($("#tabbar")), stripHint = scrollHint($("#workStrip")); // strip scrolls on phones only
    const show = (k, focus) => {
      currentCat = k;
      const c = S.categories[k];
      tabs.forEach((t, j) => { t.setAttribute("aria-selected", j === k); t.tabIndex = j === k ? 0 : -1; });
      panel.setAttribute("aria-labelledby", tabs[k].id);
      grid.replaceChildren(...featured(c).map(({ p, i, pos, fit }, n) => {
        const t = tile(p, i, true);
        t.style.setProperty("--d", `${n * 70}ms`);
        if (pos) t.style.setProperty("--pos", pos);
        if (fit === "contain") t.classList.add("tile--contain");
        return t;
      }));
      grid.scrollLeft = 0;
      stripHint();
      const total = workCount(c);
      seeAll.hidden = total <= FEATURED;
      seeAll.innerHTML = `See all <span aria-hidden="true">→</span>`;
      seeAll.setAttribute("aria-label", `See all ${total} ${c.title} works`); // screen readers still hear what opens
      const t = tabs[k];
      bar.scrollTo({ left: t.offsetLeft - (bar.clientWidth - t.offsetWidth) / 2, behavior: reduceMotion ? "auto" : "smooth" });
      if (focus) t.focus();
    };
    bar.addEventListener("click", (e) => { const t = e.target.closest(".tab"); if (t) show(tabs.indexOf(t)); });
    bar.addEventListener("keydown", (e) => {
      const keys = { ArrowRight: currentCat + 1, ArrowLeft: currentCat - 1, Home: 0, End: tabs.length - 1 };
      if (!(e.key in keys)) return;
      e.preventDefault();
      show((keys[e.key] + tabs.length) % tabs.length, true);
    });
    show(0);
    tabsHint();
  }

  /* ---------- Full-screen panel ("See all", About, Experience): close button, Esc, focus trap.
     Returns open(). ---------- */
  function panel(box, onClose) {
    const body = $(".viewer__body", box), closeBtn = $(".viewer__close", box);
    let opener = null;
    const close = () => {
      box.hidden = true;
      if (onClose) onClose();
      syncLock();
      if (opener) opener.focus({ preventScroll: true });
    };
    closeBtn.addEventListener("click", close);
    addEventListener("keydown", (e) => {
      if (box.hidden || e.defaultPrevented || !$("#lightbox").hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "Tab") { // keep focus inside
        const f = $$("button, a[href]", box), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === box)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    return () => {
      opener = document.activeElement;
      box.hidden = false;
      body.scrollTop = 0;
      syncLock();
      box.focus({ preventScroll: true });
    };
  }

  /* ---------- About / Experience: menu links open their panel instead of scrolling ---------- */
  function infoPanels() {
    ["about", "experience"].forEach((id) => {
      const open = panel($(`#${id}Pane`));
      $$(`a[href="#${id}"]`).forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); open(); }));
      if (location.hash === `#${id}`) open(); // shared link like phambichngoc.cv/#about
    });
  }

  /* ---------- "See all": every work of the current category ---------- */
  function viewer() {
    const body = $("#viewerBody");
    const show = panel($("#viewer"), () => body.replaceChildren());
    $("#seeAll").addEventListener("click", () => {
      const c = S.categories[currentCat];
      $("#viewerTitle").innerHTML = `${esc(c.title)} <small>${plural(c.projects.length, "project")} · ${plural(workCount(c), "work")}</small>`;
      body.replaceChildren(...c.projects.map((p) => {
        const art = el("article", "project", `
          <header class="project__head">
            <div><p class="project__type">${esc(p.type)}</p><h3 class="project__title">${esc(p.title)}</h3><p class="project__client">/ ${esc(p.client)}</p></div>
            <span class="project__count">${pad(p.images.length)} work${p.images.length > 1 ? "s" : ""}</span>
          </header>`);
        const gal = el("div", "gallery");
        gal.dataset.n = Math.min(p.images.length, 3);
        p.images.forEach((_, i) => gal.append(tile(p, i)));
        art.append(gal);
        return art;
      }));
      show();
    });
  }

  /* ---------- Split text into letters ---------- */
  function splitText() {
    $$("[data-split]").forEach((n) => {
      const text = n.textContent;
      n.textContent = "";
      n.setAttribute("aria-hidden", "true");
      [...text].forEach((ch, i) => {
        const s = el("span", "ch");
        s.textContent = ch === " " ? " " : ch;
        s.style.setProperty("--i", i);
        n.append(s);
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  function startReveal() {
    const targets = $$("[data-reveal], [data-split], #workGrid");
    if (reduceMotion || !("IntersectionObserver" in window)) { targets.forEach((t) => t.classList.add("is-in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach((t) => io.observe(t));
  }

  /* ---------- Loader (once per visit) ---------- */
  function loader(done) {
    const box = $("#loader");
    if (reduceMotion || sessionStorage.getItem("seen")) { box.classList.add("is-gone"); done(); return; }
    sessionStorage.setItem("seen", "1");
    const count = $("#loaderCount");
    const t0 = performance.now(), dur = 1300;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      count.textContent = Math.round(k * 100);
      if (k < 1) return requestAnimationFrame(tick);
      box.classList.add("is-done");
      setTimeout(done, 250);
      setTimeout(() => box.classList.add("is-gone"), 1000);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Nav: blur background, hide on scroll down, active link ---------- */
  function nav() {
    const bar = $("#nav");
    let last = scrollY;
    const update = () => {
      const y = scrollY;
      bar.classList.toggle("is-scrolled", y > 20);
      bar.classList.toggle("is-hidden", y > last && y > innerHeight * 0.8 && !document.body.classList.contains("locked"));
      last = y;
    };
    addEventListener("scroll", update, { passive: true });
    update();

    const links = new Map($$(".nav__links a").map((a) => [a.getAttribute("href").slice(1), a]));
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) links.forEach((a, k) => a.classList.toggle("is-active", k === e.target.id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("#top, #work, #contact").forEach((s) => spy.observe(s));
  }

  /* ---------- "#work" links: land so the tabs, the pieces and "See all" are all on screen ---------- */
  function workJump() {
    const pageY = (n, edge = "top") => n.getBoundingClientRect()[edge] + scrollY;
    $$('a[href="#work"]').forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault();
      requestAnimationFrame(() => { // after the mobile menu has closed
        const nav = $("#nav").offsetHeight, btn = $("#seeAll");
        const end = pageY(btn.hidden ? $("#workGrid") : btn, "bottom") + 24 - innerHeight;
        const y = Math.min(pageY($("#tabs")) - nav - 8, Math.max(pageY($("#work .section-title")) - nav - 16, end));
        scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
        if (!e.detail) $('.tab[aria-selected="true"]').focus({ preventScroll: true }); // keyboard only (skip link)
      });
    }));
  }

  /* ---------- Mobile menu ---------- */
  function menu() {
    const btn = $("#menuToggle"), panel = $("#menu");
    const set = (open) => {
      btn.setAttribute("aria-expanded", open);
      panel.hidden = !open;
      syncLock();
      document.body.classList.toggle("menu-open", open);
    };
    btn.addEventListener("click", () => set(panel.hidden));
    panel.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) set(false); });
    matchMedia("(min-width: 761px)").addEventListener("change", (m) => { if (m.matches) set(false); });
  }

  /* ---------- Tile tilt + "View" cursor bubble (mouse only) ---------- */
  function tilesFx() {
    if (!finePointer || reduceMotion) return;
    const cur = $("#cursor");
    let cx = -200, cy = -200, mx = -200, my = -200, raf = 0;
    const follow = () => {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = Math.abs(mx - cx) + Math.abs(my - cy) > 0.5 ? requestAnimationFrame(follow) : 0;
    };
    addEventListener("pointermove", (e) => {
      mx = e.clientX; my = e.clientY;
      if (!raf) raf = requestAnimationFrame(follow);
      const t = e.target.closest(".tile");
      cur.classList.toggle("is-on", !!t);
      if (t) {
        const r = t.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        t.style.transform = `perspective(900px) rotateY(${px * 6}deg) rotateX(${-py * 6}deg) translateY(-4px)`;
      }
    }, { passive: true });
    document.addEventListener("pointerout", (e) => {
      const t = e.target.closest && e.target.closest(".tile");
      if (t && !t.contains(e.relatedTarget)) t.style.transform = "";
    });
  }

  /* ---------- Lightbox ---------- */
  function lightbox() {
    const box = $("#lightbox"), img = $("#lbImg"), cap = $("#lbCap");
    let p = null, i = 0, opener = null;
    const show = (k) => {
      i = (k + p.images.length) % p.images.length;
      img.classList.add("is-loading");
      img.onload = () => img.classList.remove("is-loading");
      img.src = imgSrc(p.id, p.images[i]);
      img.alt = `${p.title} — ${p.type}, image ${i + 1}`;
      cap.textContent = `${p.title} · ${p.client} — ${i + 1} / ${p.images.length}`;
      [i + 1, i - 1].forEach((n) => { const m = (n + p.images.length) % p.images.length; new Image().src = imgSrc(p.id, p.images[m]); });
      const single = p.images.length < 2;
      $("#lbPrev").hidden = single; $("#lbNext").hidden = single;
    };
    const open = (proj, k, from) => {
      p = proj; opener = from; box.hidden = false; syncLock();
      show(k); $("#lbClose").focus();
    };
    const close = () => { box.hidden = true; syncLock(); img.removeAttribute("src"); if (opener) opener.focus({ preventScroll: true }); };

    document.addEventListener("click", (e) => {
      const t = e.target.closest(".tile");
      if (t) open(projects.get(t.dataset.p), +t.dataset.i, t);
    });
    $("#lbClose").addEventListener("click", close);
    $("#lbPrev").addEventListener("click", () => show(i - 1));
    $("#lbNext").addEventListener("click", () => show(i + 1));
    box.addEventListener("click", (e) => { if (e.target === box || e.target.classList.contains("lb__figure")) close(); });
    addEventListener("keydown", (e) => {
      if (box.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); close(); } // preventDefault: the viewer underneath stays open
      else if (e.key === "ArrowRight") show(i + 1);
      else if (e.key === "ArrowLeft") show(i - 1);
      else if (e.key === "Tab") { // keep focus inside
        const f = $$("button:not([hidden])", box);
        const idx = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(idx + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    let sx = 0, sy = 0;
    box.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    box.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(i + (dx < 0 ? 1 : -1));
      else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) close();
    }, { passive: true });
  }

  /* ---------- Drawn lines (trail + timeline) ---------- */
  // Smooth curve through points (Catmull-Rom -> cubic Bézier).
  const smooth = (p) => {
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
    }
    return d;
  };
  // For a path running downwards: y -> how much of it to draw so its furthest point reaches y.
  const lengthAtY = (path, total) => {
    const marks = [];
    let maxY = 0;
    for (let d = 0; d <= total; d += 12) { maxY = Math.max(maxY, path.getPointAtLength(d).y); marks.push([d, maxY]); }
    marks.push([total, Infinity]);
    return (y) => {
      let lo = 0, hi = marks.length - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (marks[mid][1] >= y) hi = mid; else lo = mid + 1; }
      return marks[lo][0];
    };
  };

  /* ---------- Trail: one thin line drawn down the page as you scroll ----------
     Built from the real layout: it runs down an empty side margin ("lane"), crosses the page
     only through empty horizontal gaps (as a soft wave), never over text or images, and ends
     beside the Contact label. Rebuilt whenever the layout changes. Returns start(). */
  function trail() {
    const main = $("main"), svg = $("#trail"), path = $("#trailPath"), tip = $("#trailTip"), ink = $("#trailInk");
    const SKIP = ".trail, .hero__petals, .marquee";
    const BOX = "img, .split, .tile, .btn, .tabs button, .badge, .hero__scroll";
    let lengthAt = null, total = 0, len = 0, goal = 0, raf = 0, started = false;

    // Reveal animations move things with translateY: measure where they come to rest.
    const shift = new Map();
    const restY = (n) => {
      if (!shift.has(n)) {
        let v = 0;
        for (let a = n; a && a !== main; a = a.parentElement) {
          const t = getComputedStyle(a).transform;
          if (t !== "none") v += new DOMMatrix(t).m42;
        }
        shift.set(n, v);
      }
      return shift.get(n);
    };

    // Boxes of every text line and image in main (main coordinates). cross = the line may pass
    // behind it along a lane but must not run inside it sideways (the marquee band).
    function obstacles(o, W) {
      const out = [];
      const add = (r, n, cross = false) => {
        if (!r.width || !r.height) return;
        const s = restY(n);
        out.push({ x1: Math.max(0, r.left - o.left), x2: Math.min(W, r.right - o.left), y1: r.top - o.top - s, y2: r.bottom - o.top - s, cross });
      };
      const walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT), range = document.createRange();
      for (let t; (t = walk.nextNode());) {
        const p = t.parentElement;
        if (!t.data.trim() || p.closest(SKIP + ", .split")) continue;
        range.selectNodeContents(t);
        for (const r of range.getClientRects()) add(r, p);
      }
      $$(BOX, main).forEach((n) => { if (!n.closest(SKIP)) add(n.getBoundingClientRect(), n); });
      add($(".marquee").getBoundingClientRect(), main, true);
      return out;
    }

    function build() {
      shift.clear();
      const o = main.getBoundingClientRect(), W = main.clientWidth, H = main.offsetHeight;
      const small = W < 600, pad = parseFloat(getComputedStyle($(".work")).paddingLeft);
      const m = small ? 6 : 14;                        // clearance around text and images
      const amp = Math.max(0, pad / 2 - m - 4);        // side-to-side sway inside a lane
      const lanes = [pad / 2, W - pad / 2];
      const step = small ? 110 : 240;                  // sway / wave length
      const end = $("#contact .eyebrow"), er = end.getBoundingClientRect();
      const endY = er.top - o.top - restY(end) + er.height / 2;
      const top = $("#nav").offsetHeight + 4;

      const obs = obstacles(o, W).map((b) => ({ ...b, x1: b.x1 - m, x2: b.x2 + m, y1: b.y1 - m, y2: b.y2 + m }));
      const laneFree = (l, ya, yb) => !obs.some((b) => !b.cross && b.y2 > ya && b.y1 < yb && b.x2 > lanes[l] - amp && b.x1 < lanes[l] + amp);

      // Empty full-width gaps = where the line may cross the page.
      const spans = obs.map((b) => [b.y1, b.y2]).sort((a, b) => a[0] - b[0]);
      const bands = [];
      let y = top;
      for (const [a, b] of spans) {
        if (a > y) bands.push({ y1: y, y2: Math.min(a, endY) });
        y = Math.max(y, b);
        if (y >= endY) break;
      }
      const minH = small ? 26 : 44;
      const gaps = bands.filter((b) => b.y2 - b.y1 >= minH).map((b) => ({ c: (b.y1 + b.y2) / 2, A: Math.min((b.y2 - b.y1) / 2 - 3, small ? 14 : 30) }));

      // A wide gap right under the nav: the line enters from the left edge there with a wave.
      const lead = gaps[0] && gaps[0].c - gaps[0].A < top + 140 ? gaps.shift() : null;
      // Preferred crossing points: about one per screen, the roomiest gap of each stretch.
      const picks = new Set();
      let last = lead ? lead.c : 0;
      gaps.forEach((g) => {
        if (g.c - last >= innerHeight * 0.7) { picks.add(g); last = g.c; }
        else if (picks.size && g.A > [...picks].pop().A) { const prev = [...picks].pop(); picks.delete(prev); picks.add(g); last = g.c; }
      });

      // Best lane sequence: crossing at a preferred gap +1, at any other gap -5 (only if a lane
      // is blocked), every lane stretch must be free, finish on the left lane.
      const y0 = lead ? lead.c + lead.A : 0;
      // (a lead wave all the way across to the right lane wins ties)
      let states = [0, 1].map((l) => ({ score: lead && l === 1 ? 1.5 : 0, y: y0, l, prev: null, at: null }));
      for (const g of gaps) {
        const next = [null, null];
        for (const s of states) {
          if (!s || !laneFree(s.l, s.y, g.c)) continue;
          for (const l of [0, 1]) {
            const cross = l !== s.l;
            const score = s.score + (cross ? (picks.has(g) ? 1 : -5) : 0);
            if (!next[l] || score > next[l].score) next[l] = { score, y: cross ? g.c + g.A : s.y, l, prev: s, at: cross ? g : null };
          }
        }
        states = next;
      }
      const fin = states[0] && laneFree(0, states[0].y, endY) ? states[0] : null;
      svg.style.display = fin ? "" : "none";
      if (!fin) return;

      // Path points: lane stretches sway gently, crossings are a wave across the gap.
      const chain = [];
      for (let s = fin; s; s = s.prev) chain.unshift(s);
      const pts = [];
      const lane = (x, ya, yb) => {
        if (yb - ya < 1) return;
        const n = Math.max(1, Math.round((yb - ya) / (step / 2)));
        for (let j = 1; j <= n; j++) pts.push([x + (j < n ? (j % 2 ? amp : -amp) : 0), ya + ((yb - ya) * j) / n]);
      };
      const wave = (x1, x2, g) => {
        let k = Math.max(1, Math.round(Math.abs(x2 - x1) / step));
        if (k % 2 === 0) k++;                          // odd: starts at the top of the gap, ends at the bottom
        const n = Math.max(4, Math.round(Math.abs(x2 - x1) / 24));
        for (let j = 0; j <= n; j++) pts.push([x1 + ((x2 - x1) * j) / n, g.c - g.A * Math.cos((Math.PI * k * j) / n)]);
      };
      let l = chain[0].l;
      if (lead) wave(-20, lanes[l], lead);
      else pts.push([lanes[l], 0]);
      for (const s of chain.slice(1)) {
        if (!s.at) continue;
        lane(lanes[l], pts[pts.length - 1][1], s.at.c - s.at.A);
        wave(lanes[l], lanes[s.l], s.at);
        l = s.l;
      }
      lane(lanes[l], pts[pts.length - 1][1], endY);

      svg.setAttribute("width", W);
      svg.setAttribute("height", H);
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const ct = $("#contact").offsetTop;
      ink.setAttribute("y1", ct);
      ink.setAttribute("y2", ct + 1);
      path.setAttribute("d", smooth(pts.filter((p, i) => !i || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1])));
      total = path.getTotalLength();
      path.style.strokeDasharray = total;
      lengthAt = lengthAtY(path, total);
      len = Math.min(len, total);
      aim(true);
    }

    const paint = () => {
      path.style.strokeDashoffset = total - len;
      const p = path.getPointAtLength(len);
      tip.setAttribute("cx", p.x);
      tip.setAttribute("cy", p.y);
      svg.classList.toggle("is-drawn", len > 4);
    };
    const tick = () => {
      len += (goal - len) * 0.12;
      if (Math.abs(goal - len) < 0.5) len = goal;
      paint();
      raf = len === goal ? 0 : requestAnimationFrame(tick);
    };
    function aim(jump) {
      if (!lengthAt) return;
      goal = !started ? 0 : reduceMotion ? total : lengthAt(innerHeight * 0.72 - main.getBoundingClientRect().top);
      if (jump || reduceMotion) { len = started ? goal : 0; paint(); return; }
      if (!raf) raf = requestAnimationFrame(tick);
    }

    let timer = 0;
    const rebuild = () => { clearTimeout(timer); timer = setTimeout(build, 120); };
    new ResizeObserver(rebuild).observe(main);
    if (document.fonts) document.fonts.ready.then(rebuild);
    addEventListener("scroll", () => aim(false), { passive: true });
    build();
    return () => { started = true; aim(false); };
  }

  /* ---------- Experience timeline: a line drawn through the dots as the panel scrolls, same ink,
     tip and easing as the trail. Built when the panel opens (its size goes from 0) or resizes. ---------- */
  function timeline() {
    const box = $(".tl"), body = box.closest(".viewer__body"), svg = $("#tl"), track = $("#tlTrack"), path = $("#tlPath"), tip = $("#tlTip"), ink = $("#tlInk");
    let lengthAt = null, dots = [], total = 0, len = 0, goal = 0, raf = 0;

    function build() {
      const W = box.clientWidth, H = box.offsetHeight;
      if (!H) { lengthAt = null; len = 0; return; } // panel closed: draw from the top again next time
      dots = $$(".exp__dot", box).map((d) => {
        const li = d.parentElement;
        return { d, x: li.offsetLeft + d.offsetLeft + d.offsetWidth / 2, y: li.offsetTop + d.offsetTop + d.offsetHeight / 2 };
      });
      // Through every dot, swaying gently between them like the trail.
      const amp = W < 600 ? 3 : 5, pts = [[dots[0].x, dots[0].y]];
      for (let k = 1; k < dots.length; k++) {
        const a = dots[k - 1], b = dots[k];
        pts.push([(a.x + b.x) / 2 + (k % 2 ? amp : -amp), (a.y + b.y) / 2], [b.x, b.y]);
      }
      svg.setAttribute("width", W);
      svg.setAttribute("height", H);
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      ink.setAttribute("y1", dots[0].y);
      ink.setAttribute("y2", dots[dots.length - 1].y);
      const d = smooth(pts);
      track.setAttribute("d", d);
      path.setAttribute("d", d);
      total = path.getTotalLength();
      path.style.strokeDasharray = total;
      lengthAt = lengthAtY(path, total);
      dots.forEach((p) => { p.at = lengthAt(p.y); });
      len = Math.min(len, total);
      aim(false);
    }

    const paint = () => {
      path.style.strokeDashoffset = total - len;
      const p = path.getPointAtLength(len);
      tip.setAttribute("cx", p.x);
      tip.setAttribute("cy", p.y);
      svg.classList.toggle("is-drawn", len > 4);
      dots.forEach((q) => q.d.classList.toggle("is-on", len > 4 && len >= q.at - 6));
    };
    const tick = () => {
      len += (goal - len) * 0.12;
      if (Math.abs(goal - len) < 0.5) len = goal;
      paint();
      raf = len === goal ? 0 : requestAnimationFrame(tick);
    };
    function aim() {
      if (!lengthAt) return;
      const atEnd = body.scrollTop + body.clientHeight >= body.scrollHeight - 2; // can't scroll further: finish it
      const y = body.clientHeight * 0.72 - (box.getBoundingClientRect().top - body.getBoundingClientRect().top);
      goal = reduceMotion || atEnd ? total : lengthAt(y);
      if (reduceMotion) { len = goal; paint(); return; }
      if (!raf) raf = requestAnimationFrame(tick);
    }

    new ResizeObserver(build).observe(box);
    if (document.fonts) document.fonts.ready.then(build);
    body.addEventListener("scroll", aim, { passive: true });
  }

  /* ---------- Copy to clipboard, flag the element for a moment ---------- */
  const copy = (text, node, done) => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(() => {
      node.classList.add("is-copied");
      setTimeout(() => { node.classList.remove("is-copied"); if (done) done(); }, 1400);
    }, () => {});
  };

  /* ---------- Contact: copy email (mail app still opens); phone opens the sheet ---------- */
  function contactLinks() {
    const mail = $("[data-copy]");
    mail.addEventListener("click", () => copy(S.contact.email, mail));

    const sheet = $("#phoneSheet");
    if (!sheet.showModal) return; // very old browser: the tel: link works as is
    // Touch devices can call; mouse devices get "Copy number" instead.
    $("#sheetCall").hidden = finePointer;
    $("#sheetCopy").hidden = !finePointer;
    $("[data-phone]").addEventListener("click", (e) => { e.preventDefault(); sheet.showModal(); });
    $("#sheetCancel").addEventListener("click", () => sheet.close());
    $("#sheetZalo").addEventListener("click", () => sheet.close());
    $("#sheetCopy").addEventListener("click", (e) =>
      copy(S.contact.phone.replace(/\s/g, ""), e.currentTarget, () => sheet.close()));
    sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); }); // backdrop
  }

  render();
  splitText();
  workTabs();
  workJump();
  nav();
  menu();
  tilesFx();
  lightbox(); // before the panels: its Escape handler must run first
  viewer();
  infoPanels();
  timeline();
  contactLinks();
  const startTrail = trail();
  loader(() => { startReveal(); startTrail(); });
})();
