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

// Product gallery — click thumbnails to swap the main image
(function () {
  const gallery = document.querySelector("[data-gallery]");
  if (!gallery) return;

  const mainImage = gallery.querySelector(".product-hero-image img");
  const thumbs = gallery.querySelectorAll(".product-thumb");
  if (!mainImage || !thumbs.length) return;

  // Preload all gallery images for snappy swaps
  thumbs.forEach((thumb) => {
    const url = thumb.dataset.image;
    if (!url) return;
    const pre = new Image();
    pre.src = url;
  });

  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      if (thumb.classList.contains("is-active")) return;

      const newSrc = thumb.dataset.image;
      const newAlt = thumb.dataset.alt || "";

      mainImage.classList.add("is-swapping");

      const swap = () => {
        mainImage.src = newSrc;
        mainImage.alt = newAlt;
        requestAnimationFrame(() => mainImage.classList.remove("is-swapping"));
      };

      const preloader = new Image();
      preloader.src = newSrc;
      if (preloader.complete) {
        setTimeout(swap, 120);
      } else {
        preloader.onload = swap;
      }

      thumbs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      thumb.classList.add("is-active");
      thumb.setAttribute("aria-selected", "true");
    });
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

// Initial peek: scroll the products carousel so the first card visibly
// extends past the left viewport edge, mirroring the right-side bleed.
function setProductsCarouselPeek() {
  const track = document.querySelector(".products-track");
  if (!track) return;
  const padLeft = parseFloat(getComputedStyle(track).paddingLeft) || 0;
  track.scrollLeft = padLeft + 80;
}
requestAnimationFrame(setProductsCarouselPeek);

// Case-detail slideshow: cross-fade slides with prev/next buttons,
// dot indicators, keyboard navigation, and auto-advance (paused on hover).
(function initCaseSlideshow() {
  const root = document.querySelector("[data-slideshow]");
  if (!root) return;
  const slides = Array.from(root.querySelectorAll(".case-detail-slide"));
  const dots = Array.from(root.querySelectorAll(".case-detail-slideshow-dot"));
  const prev = root.querySelector(".case-detail-slideshow-btn--prev");
  const next = root.querySelector(".case-detail-slideshow-btn--next");
  if (slides.length <= 1) return;

  let index = 0;
  let timer = null;
  const AUTOPLAY_MS = 6000;

  const show = (i) => {
    index = (i + slides.length) % slides.length;
    slides.forEach((slide, n) => slide.classList.toggle("is-active", n === index));
    dots.forEach((dot, n) => {
      const active = n === index;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", active ? "true" : "false");
    });
  };

  const goNext = () => show(index + 1);
  const goPrev = () => show(index - 1);

  const start = () => {
    stop();
    timer = setInterval(goNext, AUTOPLAY_MS);
  };
  const stop = () => {
    if (timer) clearInterval(timer);
    timer = null;
  };

  next.addEventListener("click", () => { goNext(); start(); });
  prev.addEventListener("click", () => { goPrev(); start(); });
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      show(parseInt(dot.dataset.index, 10));
      start();
    });
  });

  root.addEventListener("mouseenter", stop);
  root.addEventListener("mouseleave", start);
  root.addEventListener("focusin", stop);
  root.addEventListener("focusout", start);

  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { goNext(); start(); }
    if (e.key === "ArrowLeft") { goPrev(); start(); }
  });

  start();
})();

// Kundcase filter: filter cards by category pill
(function initKundcaseFilter() {
  const filters = document.querySelectorAll(".kundcase-filter");
  const items = document.querySelectorAll(".kundcase-item");
  const empty = document.querySelector(".kundcase-empty");
  if (!filters.length || !items.length) return;

  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.filter;
      filters.forEach((f) => {
        const active = f === btn;
        f.classList.toggle("is-active", active);
        f.setAttribute("aria-selected", active ? "true" : "false");
      });
      let visible = 0;
      items.forEach((item) => {
        const match = target === "alla" || item.dataset.category === target;
        item.classList.toggle("is-hidden", !match);
        if (match) visible++;
      });
      if (empty) empty.hidden = visible > 0;
    });
  });
})();
