// Enable reveal animations safely when JS is active
document.documentElement.classList.add("js-ready");

// Light / dark theme toggle with localStorage persistence
const THEME_KEY = "unique-sales-theme";
const themeToggle = document.querySelector(".theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');

const applyTheme = (theme) => {
  const isDark = theme === "dark";
  document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light theme" : "Switch to dark theme"
    );
  }
  if (themeMeta) {
    themeMeta.setAttribute("content", isDark ? "#111110" : "#F5EFE6");
  }
};

const currentTheme =
  document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
applyTheme(currentTheme);

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const next =
      document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    const persist = () => {
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {
        // Ignore storage errors
      }
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && !reduceMotion) {
      const rect = themeToggle.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = document.startViewTransition(persist);
      transition.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`
            ]
          },
          {
            duration: 520,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)"
          }
        );
      }).catch(() => {});
    } else {
      document.documentElement.classList.add("is-theme-morphing");
      persist();
      window.setTimeout(() => {
        document.documentElement.classList.remove("is-theme-morphing");
      }, 320);
    }
  });
}

// Dynamic copyright year
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// Top scroll progress indicator + sticky header state
const header = document.querySelector(".site-header");
const progressBar = document.createElement("div");
progressBar.className = "scroll-progress";
progressBar.setAttribute("aria-hidden", "true");
document.body.prepend(progressBar);

const updateScrollUI = () => {
  const scrollTop = window.scrollY;
  if (header) {
    header.classList.toggle("is-scrolled", scrollTop > 12);
  }
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
  progressBar.style.width = `${progress}%`;
};

updateScrollUI();
window.addEventListener("scroll", updateScrollUI, { passive: true });
window.addEventListener("resize", updateScrollUI, { passive: true });

// Motion-safe enhancements (counters, hero parallax, active section scroll-spy)
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1) Animated hero stat counters
if (!prefersReducedMotion) {
  const factValues = document.querySelectorAll(".hero-facts dt");
  if (factValues.length >= 2) {
    const countEl = factValues[0];
    const meshEl = factValues[1];
    const targetCount = parseInt(countEl.textContent, 10);
    const meshUnit = meshEl.querySelector(".unit");
    const duration = 850;
    const startTime = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      if (!Number.isNaN(targetCount)) {
        const val = Math.round(eased * targetCount);
        countEl.textContent = String(val).padStart(2, "0");
      }
      if (meshUnit) {
        const minV = (eased * 0.5).toFixed(1);
        const maxV = Math.round(eased * 6);
        meshEl.replaceChildren(
          document.createTextNode(`${t < 1 ? minV : "0.5"}–${maxV}`),
          meshUnit
        );
      }
      if (t < 1) {
        window.requestAnimationFrame(tick);
      }
    };
    window.requestAnimationFrame(tick);
  }
}

// 2) Subtle GPU-only parallax on hero photo & Components badge (desktop/tablet)
const heroSection = document.querySelector(".hero");
const heroFrame = document.querySelector(".media-frame");
const heroBadge = document.querySelector(".hero-badge");

if (!prefersReducedMotion && heroSection && heroFrame && heroBadge) {
  let parallaxRaf = null;
  const updateParallax = () => {
    parallaxRaf = null;
    if (window.innerWidth <= 560) {
      heroFrame.style.transform = "";
      heroBadge.style.translate = "";
      return;
    }
    const scrollY = window.scrollY;
    const limit = heroSection.offsetHeight + 120;
    if (scrollY > limit) return;
    const ratio = Math.min(1, Math.max(0, scrollY / limit));
    heroFrame.style.transform = `translate3d(0, ${(ratio * 26).toFixed(1)}px, 0)`;
    heroBadge.style.translate = `0 ${(-ratio * 14).toFixed(1)}px`;
  };

  window.addEventListener("scroll", () => {
    if (!parallaxRaf) {
      parallaxRaf = window.requestAnimationFrame(updateParallax);
    }
  }, { passive: true });
}

// 3) Active section scroll-spy in navbar
const navAnchorLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
const trackedSections = navAnchorLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && trackedSections.length > 0) {
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navAnchorLinks.forEach((link) => {
          link.classList.toggle("is-current", link.getAttribute("href") === id);
        });
      });
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
  );
  trackedSections.forEach((sec) => spy.observe(sec));
}

// 4) Pointer-tracking liquid glass reflection on "Why Us" pillar cards
if (!prefersReducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.querySelectorAll(".pillar-card").forEach((card) => {
    let glowRaf = null;
    let nextX = 0;
    let nextY = 0;

    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      nextX = ((event.clientX - rect.left) / rect.width) * 100;
      nextY = ((event.clientY - rect.top) / rect.height) * 100;
      if (!glowRaf) {
        glowRaf = window.requestAnimationFrame(() => {
          card.style.setProperty("--gx", `${nextX.toFixed(1)}%`);
          card.style.setProperty("--gy", `${nextY.toFixed(1)}%`);
          glowRaf = null;
        });
      }
    }, { passive: true });
  });
}

// Mobile navigation toggle
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector(".nav-menu");

if (menuToggle && navMenu) {
  const closeMenu = () => {
    navMenu.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    if (
      navMenu.classList.contains("is-open") &&
      !navMenu.contains(event.target) &&
      !menuToggle.contains(event.target)
    ) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
      closeMenu();
      menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 720) {
      closeMenu();
    }
  });
}

// Scroll-triggered staggered reveals
const revealGroups = [
  { selector: ".band-header, .catalog-top, .contact-info, .spec-panel, .quote-card", step: 80 },
  { selector: ".pillar-card", step: 90 },
  { selector: ".part-card", step: 70 },
  { selector: ".app-item", step: 85 }
];

const revealTargets = [];
revealGroups.forEach(({ selector, step }) => {
  document.querySelectorAll(selector).forEach((el, index) => {
    el.setAttribute("data-reveal", "");
    el.style.setProperty("--reveal-delay", `${Math.min(index * step, 350)}ms`);
    revealTargets.push(el);
  });
});

if ("IntersectionObserver" in window && revealTargets.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
  );

  revealTargets.forEach((el) => observer.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add("is-visible"));
}

// iOS-style gliding segmented filter bar + drag-to-glide + keyboard arrows
const filterBar = document.querySelector(".filter-bar");
const filterButtons = Array.from(document.querySelectorAll(".filter-pill"));
const partCards = document.querySelectorAll(".part-card");

if (filterBar && filterButtons.length > 0) {
  const thumb = document.createElement("span");
  thumb.className = "filter-thumb";
  thumb.setAttribute("aria-hidden", "true");
  filterBar.prepend(thumb);

  let activeButton =
    filterButtons.find((btn) => btn.classList.contains("is-active")) || filterButtons[0];
  let isDragging = false;
  let dragStartX = 0;
  let dragOffset = 0;
  let dragMoved = false;
  let dragPointerId = null;

  const moveThumbTo = (btn, immediate = false) => {
    if (!btn) return;
    if (immediate) {
      thumb.style.transition = "none";
    }
    const left = btn.offsetLeft;
    const width = btn.offsetWidth;
    thumb.style.width = `${width}px`;
    thumb.style.transform = `translate3d(${left}px, 0, 0)`;
    if (immediate) {
      void thumb.offsetWidth;
      thumb.style.transition = "";
    }
    thumb.classList.add("is-ready");
  };

  const ensurePillVisible = (btn) => {
    if (filterBar.scrollWidth <= filterBar.clientWidth) return;
    const targetLeft = btn.offsetLeft - (filterBar.clientWidth - btn.offsetWidth) / 2;
    filterBar.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  };

  const filterCatalog = (category) => {
    let visibleIndex = 0;
    partCards.forEach((card) => {
      const matches = category === "all" || card.dataset.category === category;
      card.classList.remove("is-filtering");
      if (matches) {
        card.classList.remove("is-hidden");
        card.classList.add("is-visible");
        card.style.animationDelay = `${visibleIndex * 55}ms`;
        void card.offsetWidth;
        card.classList.add("is-filtering");
        visibleIndex += 1;
      } else {
        card.classList.add("is-hidden");
      }
    });
  };

  const selectButton = (button, { shouldFilter = true, scrollIntoView = true, immediate = false } = {}) => {
    if (!button) return;
    const changed = button !== activeButton;
    activeButton = button;

    filterButtons.forEach((btn) => {
      const active = btn === button;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
      btn.tabIndex = active ? 0 : -1;
    });

    moveThumbTo(button, immediate);
    if (scrollIntoView) {
      ensurePillVisible(button);
    }
    if (shouldFilter && changed) {
      filterCatalog(button.dataset.filter);
    }
  };

  const getNearestButton = (xInBar) => {
    let best = activeButton;
    let minDist = Infinity;
    filterButtons.forEach((btn) => {
      const center = btn.offsetLeft + btn.offsetWidth / 2;
      const dist = Math.abs(xInBar - center);
      if (dist < minDist) {
        minDist = dist;
        best = btn;
      }
    });
    return best;
  };

  // Initialize thumb position once layout & fonts are ready
  moveThumbTo(activeButton, true);
  filterButtons.forEach((btn) => {
    btn.tabIndex = btn === activeButton ? 0 : -1;
  });
  window.addEventListener("load", () => moveThumbTo(activeButton, true));
  window.addEventListener("resize", () => moveThumbTo(activeButton, true));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => moveThumbTo(activeButton, true));
  }

  // Click selection
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (dragMoved) {
        dragMoved = false;
        return;
      }
      selectButton(button);
    });

    // Keyboard Left/Right navigation
    button.addEventListener("keydown", (event) => {
      const idx = filterButtons.indexOf(button);
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        const dir = event.key === "ArrowRight" ? 1 : -1;
        const nextBtn = filterButtons[(idx + dir + filterButtons.length) % filterButtons.length];
        selectButton(nextBtn);
        nextBtn.focus();
      }
    });
  });

  // Pointer drag-to-glide (native horizontal scroll on overflowing touch screens)
  filterBar.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    if (event.pointerType === "touch" && filterBar.scrollWidth > filterBar.clientWidth) return;
    isDragging = true;
    dragMoved = false;
    dragPointerId = event.pointerId;
    dragStartX = event.clientX;
    dragOffset = activeButton.offsetLeft;
    filterBar.classList.add("is-dragging");
  });

  filterBar.addEventListener("pointermove", (event) => {
    if (!isDragging || event.pointerId !== dragPointerId) return;
    const dx = event.clientX - dragStartX;
    if (!dragMoved && Math.abs(dx) < 6) return;

    if (!dragMoved) {
      dragMoved = true;
      filterBar.setPointerCapture?.(event.pointerId);
    }

    const minX = filterButtons[0].offsetLeft;
    const last = filterButtons[filterButtons.length - 1];
    const maxX = last.offsetLeft + last.offsetWidth - thumb.offsetWidth;
    const nextX = Math.max(minX, Math.min(maxX, dragOffset + dx));

    const barRect = filterBar.getBoundingClientRect();
    const pointerInBar = event.clientX - barRect.left + filterBar.scrollLeft;
    const hovered = getNearestButton(pointerInBar);

    thumb.style.width = `${hovered.offsetWidth}px`;
    thumb.style.transform = `translate3d(${Math.min(nextX, last.offsetLeft + last.offsetWidth - hovered.offsetWidth)}px, 0, 0)`;

    if (hovered !== activeButton) {
      activeButton = hovered;
      filterButtons.forEach((btn) => {
        const active = btn === hovered;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
        btn.tabIndex = active ? 0 : -1;
      });
      filterCatalog(hovered.dataset.filter);
    }
  });

  const endDrag = (event) => {
    if (!isDragging || (event.pointerId !== undefined && event.pointerId !== dragPointerId)) return;
    isDragging = false;
    dragPointerId = null;
    filterBar.classList.remove("is-dragging");
    moveThumbTo(activeButton);
    if (dragMoved) {
      ensurePillVisible(activeButton);
      window.setTimeout(() => {
        dragMoved = false;
      }, 0);
    }
  };

  filterBar.addEventListener("pointerup", endDrag);
  filterBar.addEventListener("pointercancel", endDrag);
}

// Pre-fill quote form when clicking "Inquire about this product"
const notesField = document.getElementById("notes");
document.querySelectorAll(".part-cta").forEach((cta) => {
  cta.addEventListener("click", () => {
    const partName = cta.dataset.part;
    if (notesField && partName) {
      notesField.value = `Inquiry for: ${partName}\nSize / mesh / HP / length: \nMachine model (if applicable): \nQuantity: `;
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
      window.setTimeout(() => notesField.focus({ preventScroll: true }), 450);
    }
  });
});

// Quote form -> opens WhatsApp with pre-filled structured inquiry
const WHATSAPP_NUMBER = "919828952522";
const quoteForm = document.getElementById("quote-form");
const statusEl = document.getElementById("status");

if (quoteForm && statusEl) {
  quoteForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(quoteForm);
    const name = String(formData.get("name") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const notes = String(formData.get("notes") || "").trim();

    const lines = [
      "Hello Unique Sales,",
      "I would like to request a quote:",
      "",
      `Name: ${name}`,
      `Phone: ${phone}`
    ];
    if (email) {
      lines.push(`Email: ${email}`);
    }
    lines.push("", "Product details & quantity:", notes);

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");

    statusEl.className = "form-status is-success";
    statusEl.replaceChildren(
      document.createTextNode("Opening WhatsApp with your quote request. If it didn't open automatically, "),
      Object.assign(document.createElement("a"), {
        href: waUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        textContent: "tap here to send on WhatsApp"
      }),
      document.createTextNode(".")
    );
  });
}
