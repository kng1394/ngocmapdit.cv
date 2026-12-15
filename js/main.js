/* Builds the page from content.js and runs the animations. */
(() => {
  "use strict";
  const S = window.SITE;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  const projects = new Map();
  S.categories.forEach((c) => c.projects.forEach((p) => projects.set(p.id, p)));
  const imgSrc = (id, name, small) => `images/work/${id}/${name}${small ? "-sm" : ""}.webp`;

  /* ---------- Render ---------- */
  function tile(p, i) {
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
    return b;
  }

  function render() {
    $("#heroYears").textContent = `Since ${S.since}`;
    $("#heroLead").textContent = S.tagline;
    $("#badgeText").textContent = `${S.role} ✦ Since ${S.since} ✦ `;

    const words = S.categories.map((c) => `<span>${esc(c.title)} <i>✦</i></span>`).join("");
    $("#marquee").innerHTML = words + words;

    $("#aboutHello").innerHTML = S.hello.map((t) => `<p>${esc(t)}</p>`).join("");
    $("#eduText").innerHTML = `${esc(S.education.years)}<br>${esc(S.education.school)}<br>${esc(S.education.major)}`;
    $("#abilities").innerHTML = S.abilities.map((a) => `<li>${esc(a)}</li>`).join("");
    $("#tools").innerHTML = S.tools.map((t) => `<li><b>${esc(t.short)}</b>${esc(t.name)}</li>`).join("");

    const strip = $("#strip");
    S.highlights.forEach(([id, name]) => {
      const p = projects.get(id);
      const i = p ? p.images.indexOf(name) : -1;
      if (i >= 0) strip.append(tile(p, i));
    });

    const total = S.categories.length;
    $("#contentsList").innerHTML = S.categories.map((c, k) => {
      const works = c.projects.reduce((n, p) => n + p.images.length, 0);
      return `<li data-reveal style="--d:${k * 70}ms"><a href="#${c.id}"><span class="lbl">${esc(c.title)}</span><span class="num">${pad(k + 1)}</span><span class="cnt">${c.projects.length} project${c.projects.length > 1 ? "s" : ""} · ${works} works</span></a></li>`;
    }).join("");
    $("#catbar").innerHTML = S.categories.map((c) => `<a href="#${c.id}">${esc(c.title)}</a>`).join("");

    const wrap = $("#categories");
    S.categories.forEach((c, k) => {
      const sec = el("section", "cat");
      sec.id = c.id;
      const works = c.projects.reduce((n, p) => n + p.images.length, 0);
      sec.innerHTML = `
        <header class="cat__opener">
          <span class="blob blob--a" data-speed="60"></span><span class="blob blob--b" data-speed="-80"></span><span class="blob blob--c" data-speed="40"></span>
          <span class="cat__index" data-reveal>${pad(k + 1)} / ${pad(total)}</span>
          <h2 class="cat__title" aria-label="${esc(c.title)}"><span class="split" data-split>${esc(c.title)}</span></h2>
          <p class="cat__meta" data-reveal>${c.projects.length} project${c.projects.length > 1 ? "s" : ""} · ${works} works</p>
        </header>
        <div class="cat__projects"></div>`;
      const list = $(".cat__projects", sec);
      c.projects.forEach((p) => {
        const art = el("article", "project");
        art.id = `p-${p.id}`;
        art.innerHTML = `
          <header class="project__head" data-reveal>
            <div><p class="project__type">${esc(p.type)}</p><h3 class="project__title">${esc(p.title)}</h3><p class="project__client">/ ${esc(p.client)}</p></div>
            <span class="project__count">${pad(p.images.length)} work${p.images.length > 1 ? "s" : ""}</span>
          </header>`;
        const gal = el("div", "gallery");
        gal.dataset.n = Math.min(p.images.length, 3);
        p.images.forEach((_, i) => {
          const t = tile(p, i);
          t.dataset.reveal = "";
          t.style.setProperty("--d", `${(i % 3) * 90}ms`);
          gal.append(t);
        });
        art.append(gal);
        list.append(art);
      });
      wrap.append(sec);
    });

    $(".exp__since").textContent = `Since ${S.since}: from creative agencies to e-commerce, media and streaming.`;
    $("#expList").innerHTML = S.experience.map((e) => `<li data-reveal><p class="exp__years">${esc(e.years)}</p><p class="exp__company">${esc(e.company)}</p><p class="exp__role">${esc(e.role)}</p></li>`).join("")
      + `<li data-reveal><p class="exp__years">${esc(S.education.years)}</p><p class="exp__company">${esc(S.education.school)}</p><p class="exp__role">${esc(S.education.major)}</p></li>`;

    const c = S.contact;
    const row = (label, value, href, ext) => `<li data-reveal><a href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ""}${label === "Email" ? " data-copy" : ""}><small>${label}</small><span>${esc(value)}</span><em>Copied</em></a></li>`;
    $("#contactList").innerHTML = row("Email", c.email, `mailto:${c.email}`)
      + row("Phone", c.phone, c.phoneLink)
      + row("Facebook", c.facebook.handle, c.facebook.url, true)
      + row("Instagram", c.instagram.handle, c.instagram.url, true);
    $("#footerName").textContent = `© ${new Date().getFullYear()} ${S.name} · ngocmapdit.cv`;
  }

  /* ---------- Split text into letters ---------- */
  function splitText() {
    $$("[data-split]").forEach((n) => {
      const text = n.textContent;
      n.textContent = "";
      n.setAttribute("aria-hidden", "true");
      [...text].forEach((ch, i) => {
        const s = el("span", "ch");
        s.textContent = ch === " " ? " " : ch;
        s.style.setProperty("--i", i);
        n.append(s);
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  function startReveal() {
    const targets = $$("[data-reveal], [data-split], .exp__list li");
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
      const hide = y > last && y > innerHeight * 0.8 && !document.body.classList.contains("locked");
      bar.classList.toggle("is-hidden", hide);
      document.documentElement.classList.toggle("nav-hidden", hide);
      last = y;
    };
    addEventListener("scroll", update, { passive: true });
    update();

    const links = new Map($$(".nav__links a").map((a) => [a.getAttribute("href").slice(1), a]));
    const catLinks = new Map($$("#catbar a").map((a) => [a.getAttribute("href").slice(1), a]));
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const id = e.target.id;
        const top = e.target.classList.contains("cat") || id === "work" ? "work" : id;
        links.forEach((a, k) => a.classList.toggle("is-active", k === top));
        if (catLinks.has(id)) {
          catLinks.forEach((a, k) => a.classList.toggle("is-active", k === id));
          const a = catLinks.get(id), bar = a.parentElement;
          bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2, behavior: reduceMotion ? "auto" : "smooth" });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("#top, #about, #work, .cat, #experience, #contact").forEach((s) => spy.observe(s));
  }

  /* ---------- Mobile menu ---------- */
  function menu() {
    const btn = $("#menuToggle"), panel = $("#menu");
    const set = (open) => {
      btn.setAttribute("aria-expanded", open);
      panel.hidden = !open;
      document.body.classList.toggle("locked", open);
      document.body.classList.toggle("menu-open", open);
    };
    btn.addEventListener("click", () => set(panel.hidden));
    panel.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) set(false); });
    matchMedia("(min-width: 761px)").addEventListener("change", (m) => { if (m.matches) set(false); });
  }

  /* ---------- Mouse parallax in the hero ---------- */
  function heroParallax() {
    if (reduceMotion || !finePointer) return;
    const hero = $(".hero"), layers = $$("[data-depth]", hero);
    let tx = 0, ty = 0, x = 0, y = 0, running = false;
    const step = () => {
      x += (tx - x) * 0.08; y += (ty - y) * 0.08;
      layers.forEach((l) => { const d = +l.dataset.depth; l.style.transform = `translate3d(${x * d}px, ${y * d}px, 0)`; });
      running = Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001;
      if (running) requestAnimationFrame(step);
    };
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      if (!running) { running = true; requestAnimationFrame(step); }
    });
  }

  /* ---------- Scroll-linked: blobs drift, timeline fills ---------- */
  function scrollFx() {
    if (reduceMotion) { $("#expProgress").style.setProperty("--p", 1); return; }
    const openers = $$(".cat__opener");
    const line = $(".exp__timeline"), bar = $("#expProgress");
    let queued = false;
    const update = () => {
      queued = false;
      const vh = innerHeight;
      openers.forEach((o) => {
        const r = o.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const k = (r.top + r.height / 2 - vh / 2) / vh;
        $$(".blob", o).forEach((b) => { b.style.transform = `translate3d(0, ${k * b.dataset.speed}px, 0) rotate(${k * 25}deg)`; });
      });
      const r = line.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height));
      bar.style.setProperty("--p", p.toFixed(3));
    };
    addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    update();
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
      cur.classList.toggle("is-on", !!t && !$("#strip").classList.contains("is-dragging"));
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

  /* ---------- Draggable strip (mouse drag; touch scrolls natively) ---------- */
  function dragStrip() {
    const track = $("#strip");
    let down = false, startX = 0, startLeft = 0, moved = 0, v = 0, lastX = 0, lastT = 0;
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = 0; startX = lastX = e.clientX; startLeft = track.scrollLeft; lastT = performance.now(); v = 0;
    });
    addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 5) track.classList.add("is-dragging");
      track.scrollLeft = startLeft - dx;
      const now = performance.now();
      v = (e.clientX - lastX) / Math.max(1, now - lastT);
      lastX = e.clientX; lastT = now;
    });
    addEventListener("pointerup", () => {
      if (!down) return;
      down = false;
      if (!reduceMotion && Math.abs(v) > 0.2) {
        let speed = v * 16;
        const glide = () => { track.scrollLeft -= speed; speed *= 0.93; if (Math.abs(speed) > 0.5) requestAnimationFrame(glide); };
        requestAnimationFrame(glide);
      }
      setTimeout(() => track.classList.remove("is-dragging"), 0);
    });
    track.addEventListener("click", (e) => { if (moved > 5) { e.preventDefault(); e.stopPropagation(); } }, true);
    track.addEventListener("dragstart", (e) => e.preventDefault());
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
      p = proj; opener = from; box.hidden = false; document.body.classList.add("locked");
      show(k); $("#lbClose").focus();
    };
    const close = () => { box.hidden = true; document.body.classList.remove("locked"); img.removeAttribute("src"); if (opener) opener.focus({ preventScroll: true }); };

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
      if (e.key === "Escape") close();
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

  /* ---------- Copy email on click (mail app still opens) ---------- */
  function copyEmail() {
    const a = $("[data-copy]");
    a.addEventListener("click", () => {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(S.contact.email).then(() => {
        a.classList.add("is-copied");
        setTimeout(() => a.classList.remove("is-copied"), 1800);
      }, () => {});
    });
  }

  render();
  splitText();
  nav();
  menu();
  heroParallax();
  scrollFx();
  tilesFx();
  dragStrip();
  lightbox();
  copyEmail();
  loader(startReveal);
})();
