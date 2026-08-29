// Select all sections that have the reveal-section class
const sections = document.querySelectorAll('.reveal-section');

// Select all navigation links in the header
const navLinks = document.querySelectorAll('.header .nav-link');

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
      if (document.querySelector(`.header .nav-link[href="#${entry.target.id}"]`)) {
        setActiveLink(entry.target.id);
      }
    } else {
      // Removing this class allows sections to re-animate when scrolling back up and down
      entry.target.classList.remove('is-visible');
    }
  });
}, {
  threshold: 0.18,
  rootMargin: '-10% 0px -20%'
});

// Observe each section
sections.forEach((section) => {
  revealObserver.observe(section);
});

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
  // Toggle menu open and closed when hamburger is tapped
  mobileNavBtn.addEventListener("click", function(e) {
    e.stopPropagation();
    mobileOverlay.classList.toggle("open");
  });

  // Close menu when any link is tapped and scroll to that section
  mobileLinks.forEach(function(link) {
    link.addEventListener("click", function() {
      mobileOverlay.classList.remove("open");
    });
  });

  // Close menu when clicking anywhere outside the menu card or button
  window.addEventListener("click", function(e) {
    const clickedInsideMenu = mobileOverlay.contains(e.target);
    const clickedInsideBtn = e.target.closest("#mobileNavBtn");

    if (!clickedInsideMenu && !clickedInsideBtn) {
      mobileOverlay.classList.remove("open");
    }
  });
}