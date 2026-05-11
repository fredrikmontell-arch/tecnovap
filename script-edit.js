// Sticky header — compact mode on scroll
(function () {
  const wrap = document.querySelector(".main-row-wrap");
  if (!wrap) return;

  const update = () => {
    if (window.scrollY > 20) {
      wrap.classList.add("is-scrolled");
    } else {
      wrap.classList.remove("is-scrolled");
    }
  };

  update();
  window.addEventListener("scroll", update, { passive: true });
})();

// Search panel toggle
(function () {
  const btn = document.querySelector(".search-btn");
  const panel = document.getElementById("search-panel");
  if (!btn || !panel) return;

  const input = panel.querySelector(".search-input");
  const closeBtn = panel.querySelector(".search-close");

  const open = () => {
    panel.classList.add("is-open");
    btn.setAttribute("aria-expanded", "true");
    panel.setAttribute("aria-hidden", "false");
    setTimeout(() => input && input.focus(), 200);
  };

  const close = () => {
    panel.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
    panel.setAttribute("aria-hidden", "true");
  };

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (panel.classList.contains("is-open")) close(); else open();
  });

  closeBtn && closeBtn.addEventListener("click", close);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel.classList.contains("is-open")) {
      close();
      btn.focus();
    }
  });

  document.addEventListener("click", (e) => {
    if (
      panel.classList.contains("is-open") &&
      !panel.contains(e.target) &&
      !btn.contains(e.target)
    ) {
      close();
    }
  });
})();

// Mobile menu toggle
(function () {
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.getElementById("primary-menu");

  if (!toggle || !menu) return;

  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Stäng meny" : "Öppna meny");
  });

  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Öppna meny");
    }
  });
})();

// Grab-and-drag horizontal carousels (desktop mouse; touch uses native scroll)
function initDragCarousel(track) {
  if (!track) return;

  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;
  let moved = false;

  track.addEventListener("mousedown", (e) => {
    isDown = true;
    moved = false;
    startX = e.pageX - track.offsetLeft;
    scrollLeft = track.scrollLeft;
  });

  const stop = () => {
    if (!isDown) return;
    isDown = false;
    track.classList.remove("is-dragging");
  };

  track.addEventListener("mouseup", stop);
  track.addEventListener("mouseleave", stop);

  track.addEventListener("mousemove", (e) => {
    if (!isDown) return;
    const x = e.pageX - track.offsetLeft;
    const walk = x - startX;
    if (Math.abs(walk) > 4 && !moved) {
      moved = true;
      track.classList.add("is-dragging");
    }
    if (moved) {
      e.preventDefault();
      track.scrollLeft = scrollLeft - walk;
    }
  });

  // Suppress click on links inside the track immediately after a drag
  track.addEventListener("click", (e) => {
    if (moved) {
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    }
  }, true);
}

initDragCarousel(document.querySelector(".products-track"));
