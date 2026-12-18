/* ==========================================================================
   cursor-glow.js — soft glow that follows the mouse.

   Two glows trail the pointer with easing (lerp):
   - the large glow eases at 0.12 per frame, so it trails softly;
   - the small glow eases at 0.22, so it moves a little faster and the motion layers.

   Over links, buttons and cards both glows grow (CSS) and darken.
   The glow fades out when the mouse leaves the window.

   Disabled on touch devices and when prefers-reduced-motion is set.
   Uses transform and opacity only (see cursor-glow.css).
   ========================================================================== */

(function () {
  "use strict";

  // Only run with a mouse-like pointer and when motion is allowed.
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!finePointer || reduceMotion) return;

  // Elements that make the glow grow and darken when the pointer is over them.
  const INTERACTIVE = "a, button, .card, .chip, input, textarea, select, .tl-card, .contact-item, .filter-btn";

  // Build the layer. It is appended to the end of <body> so it paints above the
  // fixed marble background (which is earlier in the DOM at the same z-index).
  const layer = document.createElement("div");
  layer.className = "cursor-glow-layer";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = `
    <div class="cg-track" data-ease="0.12">
      <div class="cg-glow cg-large"><span class="cg-base"></span><span class="cg-strong"></span></div>
    </div>
    <div class="cg-track" data-ease="0.22">
      <div class="cg-glow cg-small"><span class="cg-base"></span><span class="cg-strong"></span></div>
    </div>`;
  document.body.appendChild(layer);

  // Each track keeps its current position (x, y) and follows the target (tx, ty).
  const tracks = Array.from(layer.querySelectorAll(".cg-track")).map((el) => ({
    el,
    ease: Number(el.dataset.ease),
    x: 0,
    y: 0,
  }));

  let tx = 0;
  let ty = 0;
  let shown = false;
  let running = false;

  // Track the pointer. The first move reveals the glow.
  window.addEventListener("mousemove", (event) => {
    tx = event.clientX;
    ty = event.clientY;
    if (!shown) {
      shown = true;
      document.documentElement.classList.add("cg-on");
    }
    if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  }, { passive: true });

  // Animation loop: ease each track towards the pointer and move it with transform.
  function frame() {
    tracks.forEach((t) => {
      t.x += (tx - t.x) * t.ease;
      t.y += (ty - t.y) * t.ease;
      t.el.style.transform = `translate3d(${t.x.toFixed(2)}px, ${t.y.toFixed(2)}px, 0)`;
    });
    // Keep looping until both tracks have settled on the pointer, then stop to save work.
    const settled = tracks.every((t) => Math.abs(tx - t.x) < 0.1 && Math.abs(ty - t.y) < 0.1);
    if (settled) {
      running = false;
      return;
    }
    requestAnimationFrame(frame);
  }

  // Grow and darken over interactive elements.
  // pointerover/pointerout bubble, so one listener on the document covers every page element.
  const isInteractive = (node) => Boolean(node && node.closest && node.closest(INTERACTIVE));

  document.addEventListener("pointerover", (event) => {
    if (isInteractive(event.target)) document.documentElement.classList.add("cg-hover");
  });
  document.addEventListener("pointerout", (event) => {
    // Only drop the hover state when the pointer leaves the interactive element
    // for something that is not interactive.
    if (isInteractive(event.target) && !isInteractive(event.relatedTarget)) {
      document.documentElement.classList.remove("cg-hover");
    }
  });

  // Fade out when the mouse leaves the window. The next mouse move brings it back.
  document.documentElement.addEventListener("mouseleave", () => {
    document.documentElement.classList.remove("cg-on");
    shown = false;
  });
})();
