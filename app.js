(() => {
  const header = document.querySelector(".site-header");
  const nav = document.getElementById("site-nav");
  const navToggle = document.querySelector(".nav-toggle");

  // Header border while scrolling
  const onScroll = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile navigation
  const closeNav = () => {
    nav?.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
  };
  navToggle?.addEventListener("click", () => {
    const open = nav?.classList.toggle("is-open") ?? false;
    navToggle.setAttribute("aria-expanded", String(open));
  });
  nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNav));
  document.addEventListener("click", (event) => {
    if (!nav?.classList.contains("is-open")) return;
    const target = event.target;
    if (target instanceof Element && !nav.contains(target) && !navToggle?.contains(target)) {
      closeNav();
    }
  });

  // Gallery filters
  const filterButtons = [...document.querySelectorAll(".filter")];
  const galleryItems = [...document.querySelectorAll(".gallery-item")];
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter || "all";
      filterButtons.forEach((item) => item.classList.toggle("is-active", item === button));
      galleryItems.forEach((item) => {
        const visible = filter === "all" || item.dataset.category === filter;
        item.classList.toggle("is-hidden", !visible);
      });
    });
  });

  // Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = lightbox?.querySelector(".lightbox-close");
  const lightboxPrev = lightbox?.querySelector(".lightbox-prev");
  const lightboxNext = lightbox?.querySelector(".lightbox-next");

  const shots = [];
  const bySrc = new Map();
  document.querySelectorAll("[data-shot]").forEach((element) => {
    const src = element.dataset.shot;
    if (!src) return;
    if (!bySrc.has(src)) {
      const item = {
        src,
        caption: element.dataset.caption || "",
        alt: element.querySelector("img")?.getAttribute("alt") || element.dataset.caption || "Captura do Vértice",
      };
      bySrc.set(src, item);
      shots.push(item);
    } else if (!bySrc.get(src).caption && element.dataset.caption) {
      bySrc.get(src).caption = element.dataset.caption;
    }
  });

  let current = -1;

  const render = () => {
    if (current < 0 || current >= shots.length) return;
    const item = shots[current];
    if (lightboxImage) {
      lightboxImage.src = item.src;
      lightboxImage.alt = item.alt;
    }
    if (lightboxCaption) lightboxCaption.textContent = item.caption;
  };

  const openLightbox = (src) => {
    const index = shots.findIndex((item) => item.src === src);
    if (index < 0 || !lightbox) return;
    current = index;
    render();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxClose?.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lightboxImage) lightboxImage.src = "";
  };

  const step = (direction) => {
    if (!shots.length) return;
    current = (current + direction + shots.length) % shots.length;
    render();
  };

  document.querySelectorAll("[data-shot]").forEach((element) => {
    const open = () => openLightbox(element.dataset.shot || "");
    element.addEventListener("click", open);
    element.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });
    if (!element.hasAttribute("tabindex") && element.tagName !== "A" && element.tagName !== "BUTTON") {
      element.setAttribute("tabindex", "0");
      element.setAttribute("role", "button");
    }
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxPrev?.addEventListener("click", () => step(-1));
  lightboxNext?.addEventListener("click", () => step(1));
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeLightbox();
      closeNav();
      return;
    }
    if (!lightbox || lightbox.hidden) return;
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  });

  // Reveal on scroll
  const revealTargets = document.querySelectorAll(
    ".section-head, .feature-card, .showcase-copy, .showcase-media, .bento-card, .mobile-copy, .phones, .gallery-item, .download-card, .marquee",
  );
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    revealTargets.forEach((element, index) => {
      element.classList.add("reveal");
      element.style.transitionDelay = `${Math.min(index % 4, 3) * 55}ms`;
    });
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    );
    revealTargets.forEach((element) => observer.observe(element));
  }
})();
