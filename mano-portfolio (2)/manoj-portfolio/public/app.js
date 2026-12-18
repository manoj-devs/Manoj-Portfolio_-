/* =========================================================================
   Portfolio interactions (no dependencies). WebGL layers live in scene3d.js.
   ========================================================================= */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

/* use the embedded cutout for every photo, so the transparent version always shows */
if (window.PERSON_SRC) document.querySelectorAll("img[data-person]").forEach(img => (img.src = window.PERSON_SRC));

/* -------------------------------------------------------------------------
   PROJECTS — edit here. Links stay hidden until you add a real URL:
   set github: "https://github.com/manoj-devs/<repo>" or demo: "https://…"
   ------------------------------------------------------------------------- */
const projectData = {
    kgPrint: {
        index: "01",
        eyebrow: "01 / KG PRINT",
        title: "KG Print",
        type: "Online print ordering & queue management · Nov 2026",
        status: "LIVE · DEPLOYED",
        featured: true,
        viz: "queue",
        desc: "A deployed ordering app for Anil Student Xerox that replaced the physical queue. In its first 11 days, 263 students placed 548 print orders.",
        github: null,
        demo: null,
        body: `
            <p>
                KG Print is an online print-ordering and queue-management app built for
                Anil Student Xerox at KG Apartments. Students sign in with Google and use
                weekly tokens (KG-1, KG-2, and so on) instead of waiting in a physical queue.
            </p>
            <p><strong>First 11 days</strong></p>
            <ul>
                <li>263 students placed 548 orders</li>
                <li>99.6% of orders were processed successfully</li>
                <li>97.1% were completed and collected without page disputes at the counter</li>
            </ul>
            <p>
                The app includes UPI payment with a unique paise amount per order and a
                screenshot check, plus an owner dashboard with real-time alerts, editable
                pricing, and automatic PDF page counting.
            </p>
        `,
        stack: ["HTML/CSS/JS", "Supabase", "PostgreSQL", "Google OAuth", "UPI", "GitHub Pages"]
    },

    offlineStorage: {
        index: "02",
        eyebrow: "02 / OFFLINE NETWORK STORAGE",
        title: "Cross-Platform Offline Network Storage and File Management System",
        cardTitle: "Offline Network Storage",
        type: "Cross-platform file-sharing & management · In development",
        status: "IN DEVELOPMENT",
        dev: true,
        viz: "network",
        desc: "A browser-based file-sharing system in development for transferring and managing files across devices over local Wi-Fi, without internet or cloud storage.",
        github: null,
        demo: null,
        body: `
            <p>
                This project is a browser-based file-sharing platform for laptops,
                smartphones, and other devices connected to the same local Wi-Fi network.
                The host laptop's local D: drive serves as centralized storage.
            </p>
            <p><strong>Current development focus</strong></p>
            <ul>
                <li>File transfers between multiple device types over local Wi-Fi</li>
                <li>Secure upload, download, and file management</li>
                <li>Local storage on the host laptop, with no cloud or internet dependency</li>
            </ul>
        `,
        stack: ["Java", "Spring Boot", "HTML/CSS/JS", "MySQL", "Local Wi-Fi"]
    },

    vstudy: {
        index: "03",
        eyebrow: "03 / VSTUDY COURSE MONITOR",
        title: "VStudy Course Monitor",
        type: "Automated academic monitoring system",
        status: "AUTOMATION",
        viz: "flow",
        desc: "A Selenium automation project that monitors VStudy course information, stores results in SQLite, detects changes, and sends Telegram notifications.",
        github: null,
        demo: null,
        body: `
            <p>
                VStudy Course Monitor uses Selenium to collect academic course information
                from the VStudy platform, then tracks changes between checks.
            </p>
            <p><strong>Monitoring workflow</strong></p>
            <ul>
                <li>Automate course checks with Selenium</li>
                <li>Store monitoring results in SQLite</li>
                <li>Detect relevant changes and notify through Telegram</li>
            </ul>
            <p>This project uses Python, Selenium, SQLite, and the Telegram Bot API.</p>
        `,
        stack: ["Python", "Selenium", "SQLite", "Telegram Bot API"]
    }
};

/* ---------- project cards ---------- */

function vizMarkup(kind) {
    if (kind === "queue") {
        return `<div class="viz-queue"><div class="q"><b>KG-1</b><b>KG-2</b><b>KG-3</b></div><span class="pr">PRINT</span></div>
                <small>WEEKLY TOKENS → PRINT QUEUE</small>`;
    }
    if (kind === "network") {
        return `<div class="viz-flow"><b>Phone</b><b>Wi-Fi</b><b>Server</b><b>Files</b><b>D: Drive</b><span class="pkt"></span></div>
                <small>LOCAL WI-FI · NO CLOUD</small>`;
    }
    return `<div class="viz-flow"><b>VStudy</b><b>Selenium</b><b>SQLite</b><b>Diff</b><b>Telegram</b><span class="pkt"></span></div>
            <small>CHANGE DETECTION PIPELINE</small>`;
}

function renderProjects() {
    const grid = document.getElementById("projectGrid");
    grid.innerHTML = Object.entries(projectData).map(([key, p]) => {
        const links = [
            p.github ? `<a href="${p.github}" target="_blank" rel="noopener">GitHub ↗</a>` : "",
            p.demo ? `<a href="${p.demo}" target="_blank" rel="noopener">Live demo ↗</a>` : ""
        ].join("");
        return `
        <article class="pcard glass" data-project="${key}" tabindex="0" role="button" aria-label="${p.title} — open case study">
            <span class="pnum" aria-hidden="true">${p.index}</span>
            <div class="meta">
                <div class="top"><span class="idx">${p.index}</span><span class="st${p.dev ? " learn" : ""}">${p.status}</span></div>
                <h3>${p.cardTitle || p.title}</h3>
                <p class="ptype">${p.type}</p>
                <p class="desc">${p.desc}</p>
                <div class="stack">${p.stack.map(s => `<span>${s}</span>`).join("")}</div>
                ${links ? `<div class="plinks">${links}</div>` : ""}
            </div>
            <div class="pviz">${vizMarkup(p.viz)}</div>
        </article>`;
    }).join("");
}
renderProjects();

/* ---------- modal ---------- */

const modal = document.getElementById("projectModal");
let lastFocus = null;

function openProject(key) {
    const p = projectData[key];
    if (!p) return;
    document.getElementById("modalEyebrow").textContent = p.eyebrow;
    document.getElementById("modalTitle").textContent = p.title;
    document.getElementById("modalType").textContent = p.type;
    document.getElementById("modalBody").innerHTML = p.body;
    document.getElementById("modalStack").innerHTML = p.stack.map(s => `<span>${s}</span>`).join("");
    document.getElementById("modalLinks").innerHTML = [
        p.github ? `<a href="${p.github}" target="_blank" rel="noopener">GitHub ↗</a>` : "",
        p.demo ? `<a href="${p.demo}" target="_blank" rel="noopener">Live demo ↗</a>` : ""
    ].join("");
    lastFocus = document.activeElement;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    document.getElementById("modalClose").focus();
}

function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
}

document.addEventListener("click", e => {
    if (e.target.closest(".plinks a")) return;
    const card = e.target.closest("[data-project]");
    if (card) openProject(card.dataset.project);
});
document.addEventListener("keydown", e => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
    const card = e.target.closest && e.target.closest(".pcard");
    if (card && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        openProject(card.dataset.project);
    }
});
document.getElementById("modalClose").addEventListener("click", closeModal);
document.querySelector(".modal-backdrop").addEventListener("click", closeModal);

/* ---------- nav ---------- */

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
menuBtn.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
});
navLinks.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
}));

const navMap = new Map([...navLinks.querySelectorAll("a")].map(a => [a.getAttribute("href").slice(1), a]));
const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (!e.isIntersecting) return;
        navMap.forEach(l => l.classList.remove("active"));
        const l = navMap.get(e.target.id);
        if (l) l.classList.add("active");
    });
}, { rootMargin: "-45% 0px -50% 0px" });
navMap.forEach((_, id) => { const el = document.getElementById(id); if (el) spy.observe(el); });

/* ---------- entrances + count-up ---------- */

const zinObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        zinObs.unobserve(e.target);
        e.target.querySelectorAll("[data-count]").forEach(countUp);
    });
}, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".zin").forEach((el, i) => {
    // stagger siblings in lists
    const sibs = el.parentElement ? [...el.parentElement.children].filter(c => c.classList.contains("zin")) : [];
    if (sibs.length > 2) el.style.setProperty("--d", `${sibs.indexOf(el) * 0.07}s`);
    zinObs.observe(el);
});

function countUp(el) {
    const to = parseFloat(el.dataset.count);
    const from = parseFloat(el.dataset.from || 0);
    const dec = parseInt(el.dataset.dec || 0, 10);
    if (reduceMotion) { el.textContent = to.toFixed(dec); return; }
    const t0 = performance.now(), dur = 1600;
    (function step(now) {
        const k = Math.min(1, (now - t0) / dur);
        const e = 1 - Math.pow(1 - k, 3);
        el.textContent = (from + (to - from) * e).toFixed(dec);
        if (k < 1) requestAnimationFrame(step);
    })(t0);
}

/* ---------- hero: scroll progress (drives the text fly-out; shards read it in scene3d.js) ---------- */

(function heroScroll() {
    const hero = document.getElementById("hero");
    if (!hero) return;
    const set = () => {
        const r = hero.getBoundingClientRect();
        const s = Math.min(1, Math.max(0, -r.top / Math.max(1, hero.offsetHeight - innerHeight)));
        hero.style.setProperty("--s", s.toFixed(4));
    };
    addEventListener("scroll", set, { passive: true });
    set();
})();

/* ---------- projects: cards fly in from deep space as you scroll ---------- */

(function projectsAssembly() {
    const section = document.getElementById("projects");
    const cards = [...document.querySelectorAll(".pcard")];
    const desktop = () => innerWidth > 980 && !reduceMotion;
    // where each card starts: scattered in depth, turned away
    const starts = [
        { x: -620, y: -160, z: -1400, ry: 55, rx: 10 },
        { x: 680, y: -120, z: -1700, ry: -60, rx: -8 },
        { x: -560, y: 220, z: -2000, ry: 40, rx: -12 },
        { x: 640, y: 240, z: -1200, ry: -45, rx: 12 }
    ];
    const hover = new Map(cards.map(c => [c, { rx: 0, ry: 0 }]));

    function apply() {
        const r = section.getBoundingClientRect();
        const total = section.offsetHeight - innerHeight;
        const prog = desktop() ? Math.min(1, Math.max(0, -r.top / (total * 0.75))) : 1;
        cards.forEach((c, i) => {
            const s = starts[i % starts.length];
            const local = Math.min(1, Math.max(0, prog * 1.5 - i * 0.12));
            const e = 1 - Math.pow(1 - local, 3);
            const k = 1 - e;
            const h = hover.get(c);
            c.style.transform = `translate3d(${s.x * k}px, ${s.y * k}px, ${s.z * k}px) rotateY(${s.ry * k + h.ry}deg) rotateX(${s.rx * k + h.rx}deg)`;
            c.style.opacity = desktop() ? Math.min(1, 0.15 + e * 1.1).toFixed(3) : "";
        });
    }

    if (finePointer && !reduceMotion) {
        cards.forEach(c => {
            c.addEventListener("pointermove", e => {
                const b = c.getBoundingClientRect();
                const px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
                hover.set(c, { ry: (px - 0.5) * 10, rx: (0.5 - py) * 8 });
                c.style.setProperty("--gx", `${px * 100}%`);
                c.style.setProperty("--gy", `${py * 100}%`);
                apply();
            });
            c.addEventListener("pointerleave", () => { hover.set(c, { rx: 0, ry: 0 }); apply(); });
        });
    }

    let ticking = false;
    addEventListener("scroll", () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => { apply(); ticking = false; });
    }, { passive: true });
    addEventListener("resize", apply);
    apply();
})();

/* ---------- about: hanging frame swings (spring physics) ---------- */

(function hangingFrame() {
    const frame = document.getElementById("frame");
    if (!frame || reduceMotion) return;
    let angle = 0, vel = 0, lastY = scrollY, lastX = null, visible = false;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(frame);
    addEventListener("scroll", () => {
        const dy = scrollY - lastY;
        lastY = scrollY;
        if (visible) vel += Math.max(-1.5, Math.min(1.5, dy * 0.02));
    }, { passive: true });
    frame.addEventListener("pointermove", e => {
        if (lastX !== null) vel += (e.clientX - lastX) * 0.04;
        lastX = e.clientX;
    });
    frame.addEventListener("pointerleave", () => (lastX = null));
    frame.addEventListener("click", () => (vel += 6));
    (function loop() {
        // damped pendulum + a gentle idle sway
        const idle = Math.sin(performance.now() / 1400) * 1.2;
        vel += (-angle * 0.035);
        vel *= 0.965;
        angle += vel;
        angle = Math.max(-22, Math.min(22, angle));
        frame.style.setProperty("--swing", `${(angle + idle).toFixed(2)}deg`);
        requestAnimationFrame(loop);
    })();
})();

/* ---------- tech stack tiles (monograms, no brand logos) ---------- */

(function stackTiles() {
    const el = document.getElementById("stackTiles");
    const tiles = [
        ["Jv", "Java", "#ff6a3d"], ["Py", "Python", "#4aa3ff"], ["JS", "JavaScript", "#ffd43b"],
        ["&lt;/&gt;", "HTML", "#ff7a45"], ["{}", "CSS", "#4c8dff"], ["SQL", "MySQL", "#38c6d9"],
        ["git", "Git", "#ff5a36"], ["gh", "GitHub", "#e9e4e8"],
        ["Sb", "Spring Boot", "#6fd29a", true], ["/api", "REST APIs", "#ff8a99", true], ["Re", "React", "#5fd8ff", true]
    ];
    el.innerHTML = tiles.map(([g, n, c, l], k) =>
        `<div class="tile glass zin${l ? " learn" : ""}" style="--c:${c};--k:${k}"><span class="g">${g}</span><small>${n}</small></div>`).join("");
    el.querySelectorAll(".zin").forEach((t, i) => { t.style.setProperty("--d", `${i * 0.05}s`); zinObs.observe(t); });
})();

/* ---------- contact form → opens the visitor's mail app ---------- */

document.getElementById("cform").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target;
    const subject = `Portfolio enquiry from ${f.name.value}`;
    const body = `${f.msg.value}\n\n— ${f.name.value} (${f.email.value})`;
    location.href = `mailto:manojakm149@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    document.getElementById("formStatus").textContent = "Your mail app should open with the message ready to send. If it doesn't, email manojakm149@gmail.com directly.";
});

/* =========================================================================
   DSA visualiser — tiny step engine, DOM only.
   ========================================================================= */

const ALGOS = {
    arrays: {
        note: "Arrays · Move Zeroes — two pointers, in place",
        cx: "O(n) time · O(1) space",
        code: [
            "void moveZeroes(int[] a) {",
            "  int w = 0;",
            "  for (int r = 0; r < a.length; r++)",
            "    if (a[r] != 0)",
            "      swap(a, w++, r);",
            "}"
        ],
        *run() {
            const a = [0, 1, 0, 3, 12, 0, 5];
            let w = 0;
            yield { a, line: 1, cap: "w marks where the next <b>non-zero</b> goes" };
            for (let r = 0; r < a.length; r++) {
                yield { a: [...a], line: 2, ptr: { [r]: "r", [w]: w === r ? "w r" : "w" }, hl: [r], cap: `r = ${r}, a[r] = <b>${a[r]}</b>` };
                if (a[r] !== 0) {
                    [a[w], a[r]] = [a[r], a[w]];
                    yield { a: [...a], line: 4, ok: [w], hl: [r], cap: `swap → place <b>${a[w]}</b> at index ${w}` };
                    w++;
                }
            }
            yield { a, line: 5, ok: a.map((v, i) => (v ? i : -1)), cap: "zeroes pushed to the end, order kept" };
        }
    },

    search: {
        note: "Searching · Binary search on a sorted array (target 23)",
        cx: "O(log n) time",
        code: [
            "int search(int[] a, int t) {",
            "  int lo = 0, hi = a.length - 1;",
            "  while (lo <= hi) {",
            "    int mid = (lo + hi) / 2;",
            "    if (a[mid] == t) return mid;",
            "    if (a[mid] < t) lo = mid + 1;",
            "    else hi = mid - 1;",
            "  }"
        ],
        *run() {
            const a = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
            const t = 23;
            let lo = 0, hi = a.length - 1;
            yield { a, line: 1, ptr: { [lo]: "lo", [hi]: "hi" }, cap: `looking for <b>${t}</b>` };
            while (lo <= hi) {
                const mid = (lo + hi) >> 1;
                const dim = a.map((_, i) => (i < lo || i > hi ? i : -1));
                yield { a, line: 3, dim, hl: [mid], ptr: { [lo]: "lo", [mid]: "mid", [hi]: "hi" }, cap: `mid = ${mid}, a[mid] = <b>${a[mid]}</b>` };
                if (a[mid] === t) {
                    yield { a, line: 4, dim, found: [mid], cap: `found at index <b>${mid}</b> in ${3} comparisons` };
                    return;
                }
                if (a[mid] < t) {
                    lo = mid + 1;
                    yield { a, line: 5, dim: a.map((_, i) => (i < lo || i > hi ? i : -1)), cap: `${a[mid]} < ${t} → discard the left half` };
                } else {
                    hi = mid - 1;
                    yield { a, line: 6, dim: a.map((_, i) => (i < lo || i > hi ? i : -1)), cap: `${a[mid]} > ${t} → discard the right half` };
                }
            }
        }
    },

    sort: {
        note: "Sorting · Bubble sort — largest values bubble to the end",
        cx: "O(n²) time · O(1) space",
        bars: true,
        code: [
            "for (int i = 0; i < n - 1; i++)",
            "  for (int j = 0; j < n - 1 - i; j++)",
            "    if (a[j] > a[j + 1])",
            "      swap(a, j, j + 1);"
        ],
        *run() {
            const a = [42, 18, 65, 30, 8, 52, 24];
            const n = a.length;
            const done = [];
            for (let i = 0; i < n - 1; i++) {
                for (let j = 0; j < n - 1 - i; j++) {
                    yield { a: [...a], line: 2, hl: [j, j + 1], done: [...done], cap: `compare <b>${a[j]}</b> and <b>${a[j + 1]}</b>` };
                    if (a[j] > a[j + 1]) {
                        [a[j], a[j + 1]] = [a[j + 1], a[j]];
                        yield { a: [...a], line: 3, ok: [j, j + 1], done: [...done], cap: "swap" };
                    }
                }
                done.push(n - 1 - i);
                if (i >= 3) break; // keep the demo short
            }
            yield { a: [...a].sort((x, y) => x - y), line: 0, done: a.map((_, i) => i), cap: "sorted" };
        }
    },

    strings: {
        note: "Strings · Palindrome check with two pointers",
        cx: "O(n) time · O(1) space",
        code: [
            "boolean isPalindrome(String s) {",
            "  int i = 0, j = s.length() - 1;",
            "  while (i < j) {",
            "    if (s.charAt(i) != s.charAt(j)) return false;",
            "    i++; j--;",
            "  }",
            "  return true;",
            "}"
        ],
        *run() {
            const s = "RACECAR".split("");
            let i = 0, j = s.length - 1;
            const ok = [];
            yield { a: s, line: 1, ptr: { [i]: "i", [j]: "j" }, cap: `is “<b>${s.join("")}</b>” a palindrome?` };
            while (i < j) {
                yield { a: s, line: 3, hl: [i, j], ok: [...ok], ptr: { [i]: "i", [j]: "j" }, cap: `'${s[i]}' vs '${s[j]}'` };
                ok.push(i, j);
                i++;
                j--;
                yield { a: s, line: 4, ok: [...ok], ptr: i <= j ? { [i]: "i", [j]: i === j ? "i j" : "j" } : {}, cap: "match → move inward" };
            }
            yield { a: s, line: 6, found: s.map((_, k) => k), cap: "<b>true</b> — reads the same both ways" };
        }
    },

    solve: {
        note: "Problem-solving · Two Sum — same problem, better approaches",
        cx: "n = 1,000 · operations, log scale",
        code: [
            "// 1. brute force — try every pair",
            "for i: for j > i: if a[i] + a[j] == t",
            "",
            "// 2. sort, then two pointers",
            "sort(a); lo = 0; hi = n - 1;",
            "",
            "// 3. one pass with a HashMap",
            "if (seen.containsKey(t - a[i])) return;",
            "seen.put(a[i], i);"
        ],
        cx3: true,
        *run() {
            const rows = [
                { n: "Brute force", o: "O(n²)", v: 499500 },
                { n: "Sort + 2 ptr", o: "O(n log n)", v: 10000 },
                { n: "HashMap", o: "O(n)", v: 1000 }
            ];
            const shown = [];
            const lines = [1, 4, 7];
            yield { cx: rows, shown: [], line: -1, cap: "start with something that works…" };
            for (let k = 0; k < rows.length; k++) {
                shown.push(k);
                yield { cx: rows, shown: [...shown], line: lines[k], cap: k === 0 ? "…correct, but checks every pair" : k === 1 ? "sorting lets two pointers skip work" : "<b>one pass</b> — trade memory for time" };
            }
            yield { cx: rows, shown: [...shown], line: 7, cap: "brute force first, then optimise" };
        }
    }
};

(function dsaViz() {
    const root = document.getElementById("algo");
    if (!root) return;
    const viz = document.getElementById("algoViz");
    const codeEl = document.getElementById("algoCode");
    const noteEl = document.getElementById("algoNote");
    const cxEl = document.getElementById("algoCx");
    const tabs = [...root.querySelectorAll("[data-algo]")];
    const order = tabs.map(t => t.dataset.algo);

    let current = 0, iter = null, timer = null, steps = 0, stepIdx = 0, visible = false;
    const STEP = 820;

    const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const kw = s => esc(s).replace(/\b(int|void|boolean|for|while|if|else|return|String)\b/g, '<b class="k">$1</b>');

    function countSteps(name) {
        let n = 0;
        for (const _ of ALGOS[name].run()) n++;
        return n;
    }

    function select(i) {
        current = i;
        const name = order[i];
        const algo = ALGOS[name];
        tabs.forEach((t, k) => t.setAttribute("aria-selected", String(k === i)));
        codeEl.innerHTML = algo.code.map(l => `<span>${kw(l) || " "}</span>`).join("");
        noteEl.textContent = algo.note;
        cxEl.textContent = algo.cx;
        iter = algo.run();
        steps = countSteps(name);
        stepIdx = 0;
        tick();
    }

    function render(state, algo) {
        if (state.cx) {
            const max = Math.log10(500000);
            viz.innerHTML = `<div class="cx-bars">${state.cx.map((r, k) => `
                <div class="cx-row"><span>${r.n}</span>
                <i style="--w:${state.shown.includes(k) ? ((Math.log10(r.v) / max) * 100).toFixed(1) : 0}%;--c:${k === 2 ? "#e34b35" : k === 1 ? "#d8b07d" : "#5e5a53"}"></i>
                <span>${state.shown.includes(k) ? r.o : ""}</span></div>`).join("")}</div>
                <div class="algo-caption">${state.cap}</div>`;
        } else {
            const has = (arr, i) => arr && arr.includes(i);
            const max = Math.max(...state.a.map(v => (typeof v === "number" ? v : 0)));
            viz.innerHTML = `<div class="cells">${state.a.map((v, i) => {
                const cls = ["cell", algo.bars ? "bar" : "", has(state.hl, i) ? "hl" : "", has(state.ok, i) ? "ok" : "",
                    has(state.done, i) ? "done" : "", has(state.dim, i) ? "dim" : "", has(state.found, i) ? "found" : ""].join(" ");
                const style = algo.bars ? `style="--v:${Math.round((v / max) * 70)}"` : "";
                const p = state.ptr && state.ptr[i] !== undefined ? `<span class="ptr">${state.ptr[i]}</span>` : "";
                return `<div class="${cls}" ${style}>${v}${p}</div>`;
            }).join("")}</div><div class="algo-caption">${state.cap}</div>`;
        }
        codeEl.querySelectorAll(":scope > span").forEach((s, k) => s.classList.toggle("on", k === state.line));
    }

    function tick() {
        clearTimeout(timer);
        const { value, done } = iter.next();
        const algo = ALGOS[order[current]];
        if (!done) {
            stepIdx++;
            render(value, algo);
            root.querySelector('[aria-selected="true"]').style.setProperty("--prog", `${(stepIdx / steps) * 100}%`);
            if (!reduceMotion && visible) timer = setTimeout(tick, STEP);
        } else if (!reduceMotion && visible) {
            timer = setTimeout(() => select((current + 1) % order.length), 1800);
        }
    }

    tabs.forEach((t, i) => t.addEventListener("click", () => select(i)));

    new IntersectionObserver(([e]) => {
        const was = visible;
        visible = e.isIntersecting;
        if (visible && !was) tick();
        if (!visible) clearTimeout(timer);
    }, { threshold: 0.25 }).observe(root);

    if (reduceMotion) {
        // show each demo's final state; tabs still switch
        const finalState = i => {
            current = i;
            select(i);
            let last;
            for (const s of ALGOS[order[i]].run()) last = s;
            render(last, ALGOS[order[i]]);
        };
        tabs.forEach((t, i) => t.addEventListener("click", () => finalState(i)));
        finalState(0);
    } else {
        select(0);
    }
})();
