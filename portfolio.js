// Select all sections that have the reveal-section class
const sections = document.querySelectorAll('.reveal-section');

// Select all navigation links in the header
const navLinks = document.querySelectorAll('.header .nav-link');

// Track the last clicked anchor so scroll-reveal doesn't fight anchor jumps
let activeAnchorTarget = null;

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', () => {
    const id = link.getAttribute('href').slice(1);
    activeAnchorTarget = id || null;
    if (activeAnchorTarget) {
      const targetEl = document.getElementById(activeAnchorTarget);
      if (targetEl) targetEl.classList.add('is-visible');
    }
  });
});

// Function to update the active state of the navigation links
function setActiveLink(sectionId) {
  navLinks.forEach((link) => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${sectionId}`) {
      link.classList.add('active');
    }
  });
}

// Intersection Observer for scroll-reveal animations and active nav tracking
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      if (activeAnchorTarget === entry.target.id) {
        activeAnchorTarget = null;
      }
      if (document.querySelector(`.header .nav-link[href="#${entry.target.id}"]`)) {
        setActiveLink(entry.target.id);
      }
    } else if (entry.target.id !== 'home' && entry.target.id !== activeAnchorTarget) {
      // Allow sections to re-animate when scrolling back up and down
      entry.target.classList.remove('is-visible');
      entry.target.style.removeProperty('opacity');
    }
  });
  updateSectionScrollFade();
}, {
  threshold: 0.08,
  rootMargin: '-6% 0px -12%'
});

// Observe each section
sections.forEach((section) => {
  revealObserver.observe(section);
});

// ── SECTION SCROLL FADE (BOTTOM DISAPPEARS ON SCROLL) ──
const homeSection = document.getElementById('home');
const homeButtons = homeSection ? homeSection.querySelector('.home-buttons') : null;

function updateSectionScrollFade() {
  const vh = window.innerHeight || 1;
  sections.forEach((section) => {
    if (section.id !== 'home' && !section.classList.contains('is-visible')) {
      section.style.removeProperty('opacity');
      return;
    }

    const rect = section.getBoundingClientRect();
    const scrolledPast = Math.max(0, -rect.top);
    const fadeDistance = Math.min(rect.height * 0.65, vh * 0.75);
    const opacity = Math.max(0, Math.min(1, 1 - scrolledPast / fadeDistance));

    section.style.opacity = opacity.toFixed(3);
    if (section === homeSection && homeButtons) {
      homeButtons.style.pointerEvents = opacity < 0.15 ? 'none' : '';
    }
  });
}

if (homeSection) homeSection.classList.add('is-visible');
window.addEventListener('scroll', updateSectionScrollFade, { passive: true });
window.addEventListener('resize', updateSectionScrollFade);
updateSectionScrollFade();

// Optional: Custom cursor movement tracking if enabled in your CSS
const cursor = document.querySelector('.custom-cursor');
if (cursor) {
  window.addEventListener('mousemove', (e) => {
    cursor.style.opacity = '1';
    cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
  });

  window.addEventListener('mouseout', () => {
    cursor.style.opacity = '0';
  });
}

// ── MOBILE MENU ──────────────────────────────
const mobileNavBtn = document.getElementById("mobileNavBtn");
const mobileOverlay = document.getElementById("mobileOverlay");
const mobileLinks = document.querySelectorAll(".mobile-menu-link");

if (mobileNavBtn && mobileOverlay) {
  function setMobileMenuOpen(isOpen) {
    const wasOpen = mobileOverlay.classList.contains("open");
    mobileNavBtn.classList.toggle("open", isOpen);
    if (isOpen) {
      mobileOverlay.classList.remove("closing");
      mobileOverlay.classList.add("open");
    } else {
      mobileOverlay.classList.remove("open");
      if (wasOpen && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        mobileOverlay.classList.add("closing");
      } else {
        mobileOverlay.classList.remove("closing");
      }
    }
    mobileNavBtn.setAttribute("aria-expanded", String(isOpen));
    mobileNavBtn.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  }

  mobileNavBtn.addEventListener("click", function(e) {
    e.stopPropagation();
    setMobileMenuOpen(!mobileOverlay.classList.contains("open"));
  });

  mobileLinks.forEach(function(link) {
    link.addEventListener("click", function() {
      setMobileMenuOpen(false);
    });
  });

  window.addEventListener("click", function(e) {
    const clickedInsideMenu = mobileOverlay.contains(e.target);
    const clickedInsideBtn = e.target.closest("#mobileNavBtn");

    if (!clickedInsideMenu && !clickedInsideBtn) {
      setMobileMenuOpen(false);
    }
  });

  mobileOverlay.addEventListener("animationend", (e) => {
    if (e.target === mobileOverlay && e.animationName === "mobileMenuFold") {
      mobileOverlay.classList.remove("closing");
    }
  });
}

// ── REVIEW MARQUEE + HOVER BLUR MODAL ────────
const reviewTrack = document.querySelector('.review-boxes');
const whyMeTrack = document.querySelector('.why-me-boxes');
const focusOverlay = document.getElementById('reviewModal');
const focusContent = document.getElementById('reviewModalContent');
const focusCard = focusOverlay ? focusOverlay.querySelector('.review-modal-card') : null;

[reviewTrack, whyMeTrack].forEach((track) => {
  if (!track || track.dataset.cloned === 'true') return;
  Array.from(track.children).forEach((card) => {
    track.appendChild(card.cloneNode(true));
  });
  track.dataset.cloned = 'true';
});

if (focusOverlay && focusContent && focusCard) {
  let previousFocus = null;
  let ignoreHoverUntil = 0;
  let focusTriggerCard = null;
  let pointerEnteredPopup = false;
  let closeTimer = null;

  function openCardFocus(card, focusDialog = false) {
    if (focusOverlay.classList.contains('open')) return;

    previousFocus = document.activeElement;
    focusTriggerCard = card;
    pointerEnteredPopup = false;
    focusContent.replaceChildren(card.cloneNode(true));
    focusOverlay.setAttribute('aria-hidden', 'false');
    focusOverlay.classList.add('open');
    document.body.classList.add('card-focus-open');
    if (focusDialog) focusCard.focus({ preventScroll: true });
  }

  function closeCardFocus() {
    if (!focusOverlay.classList.contains('open')) return;

    window.clearTimeout(closeTimer);
    closeTimer = null;
    focusOverlay.classList.remove('open');
    focusOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('card-focus-open');
    ignoreHoverUntil = performance.now() + 400;

    if (previousFocus && previousFocus !== document.body && previousFocus.isConnected) {
      previousFocus.focus({ preventScroll: true });
    } else {
      focusCard.blur();
    }
    previousFocus = null;
    focusTriggerCard = null;
    pointerEnteredPopup = false;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      focusContent.replaceChildren();
    }
  }

  function bindCardFocus(track, selector) {
    if (!track) return;

    track.addEventListener('pointerover', (e) => {
      if (e.pointerType === 'touch' || performance.now() < ignoreHoverUntil) return;
      const card = e.target.closest(selector);
      if (!card || card.contains(e.relatedTarget)) return;
      openCardFocus(card);
    });

    track.addEventListener('click', (e) => {
      const card = e.target.closest(selector);
      if (card) openCardFocus(card, true);
    });
  }

  bindCardFocus(reviewTrack, '.review-box');
  bindCardFocus(whyMeTrack, '.why-me-box');

  focusOverlay.addEventListener('click', (e) => {
    if (e.target === focusOverlay) closeCardFocus();
  });
  document.addEventListener('pointermove', (e) => {
    if (!focusOverlay.classList.contains('open') || e.pointerType === 'touch') return;

    const pointerIsInside = (element) => {
      if (!element) return false;
      const rect = element.getBoundingClientRect();
      return e.clientX >= rect.left && e.clientX <= rect.right &&
        e.clientY >= rect.top && e.clientY <= rect.bottom;
    };

    if (pointerIsInside(focusCard)) {
      pointerEnteredPopup = true;
      window.clearTimeout(closeTimer);
      closeTimer = null;
      return;
    }

    if (pointerEnteredPopup) {
      closeCardFocus();
      return;
    }

    if (pointerIsInside(focusTriggerCard)) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
      return;
    }

    if (closeTimer === null) {
      closeTimer = window.setTimeout(closeCardFocus, 700);
    }
  });
  focusOverlay.addEventListener('transitionend', (e) => {
    if (e.target === focusOverlay && e.propertyName === 'opacity' && !focusOverlay.classList.contains('open')) {
      focusContent.replaceChildren();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCardFocus();
  });
}

// ── MOBILE TOOLS MARQUEE ─────────────────────
if (window.matchMedia('(max-width: 768px)').matches) {
  const toolTrack = document.querySelector('.tool-boxes');
  if (toolTrack && toolTrack.dataset.cloned !== 'true') {
    Array.from(toolTrack.children).forEach((item) => {
      toolTrack.appendChild(item.cloneNode(true));
    });
    toolTrack.dataset.cloned = 'true';
  }
}

const reachForm = document.getElementById("reach-form");

if (reachForm) {
  reachForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("reach-name").value.trim();
    const email = document.getElementById("reach-email").value.trim();
    const phone = document.getElementById("reach-phone").value.trim();
    const subject = document.getElementById("reach-subject").value.trim();
    const message = document.getElementById("reach-message").value.trim();

    const whatsappNumber = "233596667535";
    const text = [
      "New Portfolio Inquiry",
      `Name: ${name}`,
      `Email: ${email}`,
      phone ? `Phone: ${phone}` : null,
      subject ? `Subject: ${subject}` : null,
      "",
      message,
    ]
      .filter(Boolean)
      .join("\n");

    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  });
}