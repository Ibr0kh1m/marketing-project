/**
 * PUREAL — Premium Hair Care Landing Page
 * Vanilla JS (ES6+) · All interactive systems
 */

'use strict';

/* ══════════════════════════════════════════════════
   1. REGION DETECTION
   ══════════════════════════════════════════════════ */
const REGION_MAP = {
  '.uz':   { name: 'Uzbekistan',     flag: '🇺🇿', currency: 'UZS' },
  '.uk':   { name: 'United Kingdom', flag: '🇬🇧', currency: 'GBP' },
  '.de':   { name: 'Germany',        flag: '🇩🇪', currency: 'EUR' },
  '.fr':   { name: 'France',         flag: '🇫🇷', currency: 'EUR' },
  '.jp':   { name: 'Japan',          flag: '🇯🇵', currency: 'JPY' },
  '.au':   { name: 'Australia',      flag: '🇦🇺', currency: 'AUD' },
  '.ca':   { name: 'Canada',         flag: '🇨🇦', currency: 'CAD' },
  '.com':  { name: 'United States',  flag: '🇺🇸', currency: 'USD' },
  '.ae':   { name: 'UAE',            flag: '🇦🇪', currency: 'AED' },
  '.in':   { name: 'India',          flag: '🇮🇳', currency: 'INR' },
  '.kz':   { name: 'Kazakhstan',     flag: '🇰🇿', currency: 'KZT' },
};

const DEFAULT_REGION = { name: 'Uzbekistan', flag: '🇺🇿', currency: 'UZS' };

function detectRegion() {
  const hostname = window.location.hostname.toLowerCase();

  // Find longest matching suffix (e.g. prefer .co.uk over .uk if present)
  let matched = null;
  let matchLen = 0;

  for (const [suffix, data] of Object.entries(REGION_MAP)) {
    if (hostname.endsWith(suffix) && suffix.length > matchLen) {
      matched = data;
      matchLen = suffix.length;
    }
  }

  return matched || DEFAULT_REGION;
}

function applyRegion() {
  const region = detectRegion();
  const label  = `${region.flag} ${region.name}`;

  // Header badge
  const regionLabel = document.getElementById('regionLabel');
  if (regionLabel) regionLabel.textContent = label;

  // Overlay menu
  const overlayRegionLabel = document.getElementById('overlayRegionLabel');
  if (overlayRegionLabel) overlayRegionLabel.textContent = label;

  // Footer
  const footerRegionLabel = document.getElementById('footerRegionLabel');
  if (footerRegionLabel) footerRegionLabel.textContent = label;
}


/* ══════════════════════════════════════════════════
   2. STICKY HEADER — scroll state
   ══════════════════════════════════════════════════ */
function initStickyHeader() {
  const header = document.getElementById('siteHeader');
  if (!header) return;

  let ticking = false;

  const onScroll = () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        header.classList.toggle('scrolled', window.scrollY > 20);
        ticking = false;
      });
      ticking = true;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
}


/* ══════════════════════════════════════════════════
   3. HAMBURGER + OVERLAY MENU
   ══════════════════════════════════════════════════ */
function initOverlayMenu() {
  const hamburger   = document.getElementById('hamburger');
  const overlayMenu = document.getElementById('overlayMenu');
  const backdrop    = document.getElementById('overlayBackdrop');
  const closeBtn    = document.getElementById('overlayClose');

  if (!hamburger || !overlayMenu) return;

  let isOpen = false;

  const STAGGER_MS = 60;

  function openMenu() {
    isOpen = true;
    overlayMenu.classList.add('is-open');
    backdrop.classList.add('is-open');
    hamburger.classList.add('is-open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';

    // Stagger animate primary links
    const links = overlayMenu.querySelectorAll('.overlay-link');
    links.forEach((link, i) => {
      link.style.transitionDelay = `${i * STAGGER_MS + 100}ms`;
    });
  }

  function closeMenu() {
    isOpen = false;
    overlayMenu.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    hamburger.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';

    // Reset delays
    const links = overlayMenu.querySelectorAll('.overlay-link');
    links.forEach(link => { link.style.transitionDelay = '0ms'; });
  }

  hamburger.addEventListener('click', () => isOpen ? closeMenu() : openMenu());
  closeBtn?.addEventListener('click', closeMenu);
  backdrop.addEventListener('click', closeMenu);

  // Close on ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closeMenu();
  });

  // Close on nav link click (overlay secondary links)
  overlayMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      if (isOpen) closeMenu();
    });
  });
}


/* ══════════════════════════════════════════════════
   4. AOS — Animate On Scroll (vanilla, no library)
   ══════════════════════════════════════════════════ */
function initAOS() {
  const els = document.querySelectorAll('.aos-fade-up');
  if (!els.length) return;

  // Apply delay from data-delay attribute
  els.forEach(el => {
    const delay = el.getAttribute('data-delay');
    if (delay) el.style.transitionDelay = `${delay}ms`;
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('aos-animate');
          observer.unobserve(entry.target); // fire once
        }
      });
    },
    {
      threshold:  0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  els.forEach(el => observer.observe(el));
}


/* ══════════════════════════════════════════════════
   5. STATS — Animated counter
   ══════════════════════════════════════════════════ */
function animateCounter(el, target, duration = 1600) {
  const start  = performance.now();
  const from   = 0;

  const step = (now) => {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out expo
    const eased    = 1 - Math.pow(2, -10 * progress);
    const current  = Math.round(from + (target - from) * eased);
    el.textContent = current;
    if (progress < 1) requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
}

function initStatsCounters() {
  const statNums = document.querySelectorAll('.stat-num[data-target]');
  if (!statNums.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el     = entry.target;
          const target = parseInt(el.getAttribute('data-target'), 10);
          animateCounter(el, target);
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );

  statNums.forEach(el => observer.observe(el));
}


/* ══════════════════════════════════════════════════
   6. SMOOTH SCROLL — internal anchor links
   ══════════════════════════════════════════════════ */
function initSmoothScroll() {
  const HEADER_OFFSET = 80; // px to compensate for sticky header

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();

      const top = target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}


/* ══════════════════════════════════════════════════
   7. PRODUCT CARD — hover tilt micro-interaction
   ══════════════════════════════════════════════════ */
function initCardTilt() {
  const TILT_MAX = 8; // degrees

  document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect   = card.getBoundingClientRect();
      const x      = e.clientX - rect.left;
      const y      = e.clientY - rect.top;
      const cx     = rect.width  / 2;
      const cy     = rect.height / 2;
      const tiltX  = ((y - cy) / cy) * -TILT_MAX;
      const tiltY  = ((x - cx) / cx) *  TILT_MAX;

      card.style.transform =
        `translateY(-8px) perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}


/* ══════════════════════════════════════════════════
   8. TESTIMONIALS — pause marquee on focus (a11y)
   ══════════════════════════════════════════════════ */
function initTestimonials() {
  const inner = document.getElementById('testimonialsInner');
  if (!inner) return;

  inner.querySelectorAll('a, button').forEach(el => {
    el.addEventListener('focus', () => { inner.style.animationPlayState = 'paused'; });
    el.addEventListener('blur',  () => { inner.style.animationPlayState = 'running'; });
  });
}


/* ══════════════════════════════════════════════════
   9. PARALLAX — subtle hero parallax on scroll
   ══════════════════════════════════════════════════ */
function initHeroParallax() {
  const video = document.querySelector('.hero-video');
  if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const factor  = 0.35;
        video.style.transform = `translateY(${scrollY * factor}px)`;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}


/* ══════════════════════════════════════════════════
   10. CURSOR GLOW — subtle ambient follow effect
   ══════════════════════════════════════════════════ */
function initCursorGlow() {
  if (window.matchMedia('(pointer: coarse)').matches) return; // skip touch

  const glow = document.createElement('div');
  glow.id = 'cursorGlow';
  Object.assign(glow.style, {
    position:       'fixed',
    top:            '0',
    left:           '0',
    width:          '400px',
    height:         '400px',
    borderRadius:   '50%',
    background:     'radial-gradient(circle, rgba(201,169,110,0.06) 0%, transparent 70%)',
    pointerEvents:  'none',
    zIndex:         '1',
    transform:      'translate(-50%, -50%)',
    transition:     'opacity 0.3s',
    willChange:     'transform',
  });
  document.body.appendChild(glow);

  let mx = 0, my = 0;
  let cx = 0, cy = 0;
  let rafId;

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
  });

  const lerp = (a, b, t) => a + (b - a) * t;

  const tick = () => {
    cx = lerp(cx, mx, 0.08);
    cy = lerp(cy, my, 0.08);
    glow.style.transform = `translate(${cx - 200}px, ${cy - 200}px)`;
    rafId = requestAnimationFrame(tick);
  };

  tick();
}


/* ══════════════════════════════════════════════════
   INIT — DOMContentLoaded
   ══════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  applyRegion();
  initStickyHeader();
  initOverlayMenu();
  initAOS();
  initStatsCounters();
  initSmoothScroll();
  initCardTilt();
  initTestimonials();
  initHeroParallax();
  initCursorGlow();

  console.log(
    '%cPUREAL %cv1.0.0',
    'color:#c9a96e;font-family:sans-serif;font-weight:900;font-size:1.2rem;',
    'color:#888;font-size:0.8rem;'
  );
});
