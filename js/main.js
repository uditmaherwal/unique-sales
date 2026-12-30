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
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (e) {
      // Ignore storage errors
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

// Catalog category filtering with crisp re-entry animation
const filterButtons = document.querySelectorAll(".filter-pill");
const partCards = document.querySelectorAll(".part-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.filter;

    filterButtons.forEach((btn) => {
      const active = btn === button;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    let visibleIndex = 0;
    partCards.forEach((card) => {
      const matches = category === "all" || card.dataset.category === category;
      card.classList.remove("is-filtering");
      if (matches) {
        card.classList.remove("is-hidden");
        card.classList.add("is-visible");
        card.style.animationDelay = `${visibleIndex * 55}ms`;
        // Force reflow so filter animation replays cleanly
        void card.offsetWidth;
        card.classList.add("is-filtering");
        visibleIndex += 1;
      } else {
        card.classList.add("is-hidden");
      }
    });
  });
});

// Pre-fill quote form when clicking "Inquire about this part"
const notesField = document.getElementById("notes");
document.querySelectorAll(".part-cta").forEach((cta) => {
  cta.addEventListener("click", () => {
    const partName = cta.dataset.part;
    if (notesField && partName) {
      notesField.value = `Inquiry for: ${partName}\nSize / mesh / machine model: \nQuantity: `;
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
    lines.push("", "Part details & quantity:", notes);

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

// Subtle context-aware cursor follower (pointer devices + motion enabled only)
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (finePointer.matches && !reducedMotion.matches) {
  const dot = document.createElement("div");
  dot.className = "cursor-dot";
  dot.setAttribute("aria-hidden", "true");

  const ring = document.createElement("div");
  ring.className = "cursor-ring";
  ring.setAttribute("aria-hidden", "true");

  const ringLabel = document.createElement("span");
  ringLabel.className = "cursor-ring__label";
  ring.appendChild(ringLabel);

  document.body.append(dot, ring);

  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;
  let ringScale = 1;
  let targetScale = 1;
  let visible = false;
  let rafId = null;

  const updatePosition = () => {
    ringX += (mouseX - ringX) * 0.2;
    ringY += (mouseY - ringY) * 0.2;
    ringScale += (targetScale - ringScale) * 0.28;
    ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${ringScale.toFixed(3)})`;

    if (
      Math.abs(mouseX - ringX) > 0.2 ||
      Math.abs(mouseY - ringY) > 0.2 ||
      Math.abs(targetScale - ringScale) > 0.005
    ) {
      rafId = window.requestAnimationFrame(updatePosition);
    } else {
      rafId = null;
    }
  };

  const setRingLabel = (text) => {
    if (text) {
      ringLabel.textContent = text;
      ring.classList.add("is-label");
      ring.classList.remove("is-hover");
    } else {
      ring.classList.remove("is-label");
    }
  };

  const updateContext = (target) => {
    if (!(target instanceof Element)) return;

    const isTextField = Boolean(target.closest("input, textarea, select"));
    dot.classList.toggle("is-hidden", isTextField);
    ring.classList.toggle("is-hidden", isTextField);
    if (isTextField) return;

    const onDark = Boolean(target.closest(".band-dark, .spec-panel, .site-footer"));
    ring.classList.toggle("is-on-dark", onDark);

    const waTarget = target.closest(".wa-fab, .btn-wa, .detail-wa");
    ring.classList.toggle("is-wa", Boolean(waTarget));

    const partCard = target.closest(".part-card");
    const heroMedia = target.closest(".media-frame");
    const interactive = target.closest("a, button");

    if (interactive && !partCard) {
      setRingLabel("");
      ring.classList.add("is-hover");
    } else if (partCard) {
      const cat = partCard.dataset.category;
      const labels = {
        grinding: "Grinding",
        sieves: "Sieves",
        electrical: "Electrical",
        hardware: "Hardware",
        "wire-ropes": "Wire Ropes"
      };
      setRingLabel(interactive ? "Inquire" : labels[cat] || "View");
    } else if (heroMedia) {
      setRingLabel("Parts");
    } else {
      setRingLabel("");
      ring.classList.remove("is-hover");
    }
  };

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    mouseX = event.clientX;
    mouseY = event.clientY;
    dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;

    if (!visible) {
      ringX = mouseX;
      ringY = mouseY;
      visible = true;
      dot.classList.add("is-visible");
      ring.classList.add("is-visible");
    }

    updateContext(event.target);

    if (!rafId) {
      rafId = window.requestAnimationFrame(updatePosition);
    }
  }, { passive: true });

  document.addEventListener("pointerdown", () => {
    targetScale = 0.84;
    if (!rafId) rafId = window.requestAnimationFrame(updatePosition);
  });

  document.addEventListener("pointerup", () => {
    targetScale = 1;
    if (!rafId) rafId = window.requestAnimationFrame(updatePosition);
  });

  document.addEventListener("mouseleave", () => {
    visible = false;
    dot.classList.remove("is-visible");
    ring.classList.remove("is-visible");
  });
}
