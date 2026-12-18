/* ==========================================================================
   main.js — shared behaviour for every page.
   Needs projects.js to be loaded first (it provides PROJECTS and SKILL_GROUPS).

   1. Setup                5. Reveal on scroll      9. Timeline fill
   2. Navbar               6. Hero text effects     10. Cursor and pointer effects
   3. Page transitions     7. Counters              11. Projects, toolbox, marquee
   4. Scroll progress      8. Helpers
   ========================================================================== */

(function () {
  "use strict";

  /* 1. Setup ---------------------------------------------------------------- */

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  document.documentElement.classList.add("js");

  /* 8. Helpers -------------------------------------------------------------- */

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[ch]));
  }

  function uniqueSkills() {
    return [...new Set(Object.values(SKILL_GROUPS).flat())];
  }

  /* 2. Navbar --------------------------------------------------------------- */

  /* The pill's sliding highlight. One absolutely positioned element moves to
     whichever link is active or hovered, so the highlight glides between them. */
  function setupNav() {
    const pill = $(".pill");
    if (!pill) return;
    const menu = $(".nav-links", pill);
    const toggle = $(".menu-toggle", pill);
    const indicator = $(".pill-indicator", pill);
    const links = $$(".nav-links a", pill);
    const isSmall = () => window.matchMedia("(max-width: 820px)").matches;

    const linkFor = (href) => links.find((a) => a.getAttribute("href") === href);
    const here = location.pathname.split("/").pop() || "index.html";

    // Move the highlight behind a link (or hide it, on small screens).
    const moveIndicator = (link) => {
      if (!indicator) return;
      if (!link || isSmall()) {
        indicator.style.opacity = "0";
        return;
      }
      const p = pill.getBoundingClientRect();
      const r = link.getBoundingClientRect();
      indicator.style.left = `${r.left - p.left}px`;
      indicator.style.width = `${r.width}px`;
      indicator.style.opacity = "1";
    };

    // Active link: the one for this page. On the home page, About is active
    // while its section is on screen (scroll-spy below).
    let current = linkFor(here) || linkFor("index.html");
    const setCurrent = (link) => {
      links.forEach((a) => a.classList.toggle("active", a === link));
      current = link;
      moveIndicator(link);
    };
    setCurrent(current);

    // Hover and keyboard focus slide the highlight; leaving returns it to the active link.
    links.forEach((a) => {
      a.addEventListener("mouseenter", () => moveIndicator(a));
      a.addEventListener("focus", () => moveIndicator(a));
    });
    if (menu) {
      menu.addEventListener("mouseleave", () => moveIndicator(current));
      menu.addEventListener("focusout", () => moveIndicator(current));
    }
    window.addEventListener("resize", () => moveIndicator(current));
    window.addEventListener("load", () => moveIndicator(current));

    // Scroll-spy on the home page: About highlights when #about is in view.
    const about = $("#about");
    const aboutLink = linkFor("index.html#about");
    const homeLink = linkFor("index.html");
    if (here === "index.html" && about && aboutLink && homeLink && "IntersectionObserver" in window) {
      const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => setCurrent(entry.isIntersecting ? aboutLink : homeLink));
      }, { rootMargin: "-45% 0px -50% 0px" });
      spy.observe(about);
    }

    // Hamburger on small screens: opens the blurred dropdown below the pill.
    if (toggle && menu) {
      toggle.addEventListener("click", () => {
        const open = menu.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      });
      menu.addEventListener("click", (event) => {
        if (event.target.closest("a")) {
          menu.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.setAttribute("aria-label", "Open menu");
        }
      });
    }
  }

  /* Dark / light mode. The choice is saved in localStorage. With no saved choice,
     the page follows the system setting (prefers-color-scheme) and keeps following it. */
  function setupTheme() {
    const btn = $(".theme-toggle");
    const root = document.documentElement;
    const label = (mode) => (mode === "dark" ? "Switch to light mode" : "Switch to dark mode");
    const apply = (mode) => {
      root.dataset.theme = mode;
      if (btn) btn.setAttribute("aria-label", label(mode));
    };

    let saved = null;
    try { saved = localStorage.getItem("theme"); } catch (e) { /* storage blocked */ }
    apply(root.dataset.theme || "light");

    if (btn) {
      btn.addEventListener("click", () => {
        const next = root.dataset.theme === "dark" ? "light" : "dark";
        apply(next);
        try { localStorage.setItem("theme", next); } catch (e) { /* storage blocked */ }
      });
    }

    // Follow the system setting until the visitor picks one.
    if (!saved && window.matchMedia) {
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
        apply(e.matches ? "dark" : "light");
      });
    }
  }

  /* 3. Page transitions ----------------------------------------------------- */

  // Fades the page out before following an internal link.
  // The fade-in is a CSS animation on <main> (see style.css).
  function setupPageTransitions() {
    if (reduceMotion) return;

    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const a = event.target.closest("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;

      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return; // same page: let anchors scroll

      event.preventDefault();
      document.body.classList.add("is-leaving");
      setTimeout(() => { location.href = url.href; }, 280);
    });

    // Coming back with the browser's back button should not leave the page faded.
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) document.body.classList.remove("is-leaving");
    });
  }

  /* 4. Scroll progress and header state ------------------------------------- */

  function setupScrollEffects() {
    const header = $(".site-header");

    const bar = document.createElement("div");
    bar.className = "progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.prepend(bar);

    let queued = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? window.scrollY / max : 0;
      bar.style.transform = `scaleX(${ratio})`;
      if (header) header.classList.toggle("scrolled", window.scrollY > 8);
      queued = false;
    };

    window.addEventListener("scroll", () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* 5. Reveal on scroll ----------------------------------------------------- */

  // Elements with .reveal fade and rise into place. Siblings are staggered.
  function setupReveal() {
    const items = $$(".reveal");
    const counts = new Map();
    items.forEach((el) => {
      const index = counts.get(el.parentElement) || 0;
      // Keep an explicit --d set in the markup (e.g. the timeline's 100ms stagger).
      if (!el.style.getPropertyValue("--d")) {
        el.style.setProperty("--d", `${Math.min(index, 6) * 90}ms`);
      }
      counts.set(el.parentElement, index + 1);
    });

    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("in"));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    items.forEach((el) => io.observe(el));
  }

  /* 6. Hero text effects ---------------------------------------------------- */

  // Wraps each word of [data-split] in a span so CSS can reveal them one by one.
  function splitHeadline() {
    $$("[data-split]").forEach((el) => {
      const words = el.textContent.trim().split(/\s+/);
      el.setAttribute("aria-label", words.join(" "));
      el.textContent = "";
      words.forEach((word, i) => {
        const span = document.createElement("span");
        span.className = "word";
        span.style.setProperty("--i", i);
        span.setAttribute("aria-hidden", "true");
        span.textContent = word;
        el.append(span, " ");
      });
    });
  }

  // Types out each role in turn: "Full Stack Developer", "Java Developer", "Problem Solver".
  function typeRoles() {
    const el = $("[data-typed]");
    if (!el) return;
    let words;
    try { words = JSON.parse(el.dataset.typed); } catch (e) { return; }
    if (!words.length) return;

    if (reduceMotion) {
      el.textContent = words[0];
      return;
    }

    let wordIndex = 0;
    let charCount = 0;
    let deleting = false;

    const tick = () => {
      const word = words[wordIndex];
      if (!deleting) {
        charCount += 1;
        el.textContent = word.slice(0, charCount);
        if (charCount === word.length) {
          deleting = true;
          setTimeout(tick, 1600);
          return;
        }
        setTimeout(tick, 90);
      } else {
        charCount -= 1;
        el.textContent = word.slice(0, charCount);
        if (charCount === 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % words.length;
        }
        setTimeout(tick, deleting ? 45 : 400);
      }
    };
    tick();
  }

  /* 7. Counters ------------------------------------------------------------- */

  // Fills [data-count-source] elements from the data, so the numbers stay correct.
  function fillCounterSources() {
    $$("[data-count-source]").forEach((el) => {
      el.dataset.count = el.dataset.countSource === "projects"
        ? PROJECTS.length
        : uniqueSkills().length;
    });
  }

  // Counts [data-count] numbers up from 0 when they scroll into view.
  function setupCounters() {
    const nodes = $$("[data-count]");
    if (!nodes.length) return;

    const run = (el) => {
      const target = Number(el.dataset.count);
      if (reduceMotion) {
        el.textContent = target;
        return;
      }
      const start = performance.now();
      const duration = 1400;
      const step = (now) => {
        const p = Math.min((now - start) / duration, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if (!("IntersectionObserver" in window)) {
      nodes.forEach(run);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          run(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    nodes.forEach((el) => io.observe(el));
  }

  /* 9. Timeline fill -------------------------------------------------------- */

  // The gradient line grows with scroll progress through the timeline. Each entry
  // gets .lit once the bottom of the fill has passed its dot, which scales the dot up.
  function setupTimeline() {
    const timeline = $(".timeline");
    if (!timeline) return;
    const fill = $(".timeline-fill", timeline);
    const items = $$(".tl-item", timeline);
    const dots = items.map((item) => $(".tl-dot", item));
    if (!fill) return;

    if (reduceMotion) {
      fill.style.height = "100%";
      items.forEach((item) => item.classList.add("lit"));
      return;
    }

    let queued = false;
    const update = () => {
      queued = false;
      const rect = timeline.getBoundingClientRect();
      const line = window.innerHeight * 0.6;               // the fill reaches this line of the viewport
      const progress = Math.min(Math.max((line - rect.top) / rect.height, 0), 1);
      const px = progress * rect.height;
      fill.style.height = `${px}px`;

      const fillBottom = rect.top + px;                     // viewport y where the fill ends
      dots.forEach((dot, i) => {
        if (!dot) return;
        const d = dot.getBoundingClientRect();
        items[i].classList.toggle("lit", d.top + d.height / 2 <= fillBottom);
      });
    };

    const schedule = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
  }

  /* 10. Cursor and pointer effects ------------------------------------------ */

  // Small dot with a trailing ring. Only on devices with a fine pointer (not touch).
  function setupCursor() {
    if (!finePointer || reduceMotion) return;
    document.documentElement.classList.add("has-cursor");

    const dot = document.createElement("div");
    dot.className = "cursor-dot";
    const ring = document.createElement("div");
    ring.className = "cursor-ring";
    document.body.append(dot, ring);

    let x = 0, y = 0, rx = 0, ry = 0;
    window.addEventListener("pointermove", (e) => {
      x = e.clientX;
      y = e.clientY;
      dot.style.transform = `translate(${x}px, ${y}px)`;
    });

    const follow = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(follow);
    };
    follow();

    const interactive = "a, button, .card, .chip, input, textarea, select";
    document.addEventListener("pointerover", (e) => {
      if (e.target.closest(interactive)) ring.classList.add("big");
    });
    document.addEventListener("pointerout", (e) => {
      if (e.target.closest(interactive)) ring.classList.remove("big");
    });
  }

  // Magnetic buttons pull toward the pointer; cards tilt and lift.
  function bindPointerEffects(root = document) {
    if (!finePointer || reduceMotion) return;

    $$(".magnetic", root).forEach((el) => {
      if (el.dataset.bound) return;
      el.dataset.bound = "1";
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.25;
        el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });

    $$(".tilt", root).forEach((el) => {
      if (el.dataset.bound) return;
      el.dataset.bound = "1";
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform =
          `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-6px)`;
        el.style.boxShadow = "0 18px 40px rgba(10, 10, 10, 0.10)";
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
        el.style.boxShadow = "";
      });
    });
  }

  /* 11. Projects, toolbox and marquee --------------------------------------- */

  // One project card, built from a PROJECTS entry.
  function projectCard(p) {
    const shot = p.screenshot
      ? `<img src="${escapeHTML(p.screenshot)}" alt="Screenshot of ${escapeHTML(p.title)}" loading="lazy">`
      : `<div class="shot-placeholder" role="img" aria-label="Screenshot placeholder for ${escapeHTML(p.title)}">
           <span>Screenshot placeholder<small>Add a file in assets/screenshots/ and set screenshot in projects.js</small></span>
         </div>`;
    const tags = p.tech.map((t) => `<span class="chip">${escapeHTML(t)}</span>`).join("");
    const github = p.github
      ? `<a class="btn btn-ghost btn-sm magnetic" href="${escapeHTML(p.github)}" target="_blank" rel="noopener">GitHub</a>`
      : "";
    const live = p.live
      ? `<a class="btn btn-primary btn-sm magnetic" href="${escapeHTML(p.live)}" target="_blank" rel="noopener">Live</a>`
      : "";

    return `
      <article class="card project tilt reveal" data-cat="${escapeHTML(p.category)}">
        <div class="shot">${shot}</div>
        <span class="eyebrow">${escapeHTML(CATEGORY_LABELS[p.category] || p.category)}</span>
        <h3>${escapeHTML(p.title)}</h3>
        <p>${escapeHTML(p.description)}</p>
        <div class="tags">${tags}</div>
        <div class="card-links">${github}${live}</div>
      </article>`;
  }

  // Home page shows the featured projects. Projects page shows all, with filters.
  function setupProjects() {
    const featured = $("#featuredGrid");
    if (featured) {
      featured.innerHTML = PROJECTS.filter((p) => p.featured).map(projectCard).join("");
    }

    const grid = $("#projectGrid");
    if (!grid) return;
    grid.innerHTML = PROJECTS.map(projectCard).join("");

    const buttons = $$("[data-filter]");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;
        buttons.forEach((b) => {
          const on = b === btn;
          b.classList.toggle("active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        $$(".project", grid).forEach((card) => {
          card.hidden = !(filter === "all" || card.dataset.cat === filter);
        });
      });
    });
  }

  // Toolbox page: one card per skill group.
  function setupToolbox() {
    const root = $("#toolbox");
    if (!root) return;
    root.innerHTML = Object.entries(SKILL_GROUPS).map(([group, items]) => `
      <div class="card skill-group reveal">
        <h3>${escapeHTML(group)}</h3>
        <div class="tags">${items.map((s) => `<span class="chip">${escapeHTML(s)}</span>`).join("")}</div>
      </div>`).join("");
  }

  // Home page marquee: every skill, written twice so the loop is seamless.
  function setupMarquee() {
    const track = $("#marqueeTrack");
    if (!track) return;
    const names = uniqueSkills().map((s) => `<span>${escapeHTML(s)}</span>`).join("");
    track.innerHTML = names + names;
  }

  /* Start -------------------------------------------------------------------- */

  function init() {
    splitHeadline();
    setupTheme();
    setupNav();
    setupPageTransitions();
    setupScrollEffects();
    setupProjects();
    setupToolbox();
    setupMarquee();
    fillCounterSources();
    setupReveal();
    setupCounters();
    typeRoles();
    setupTimeline();
    setupCursor();
    bindPointerEffects();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
