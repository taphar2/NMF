// Nuhu Mufumba Foundation - small interactions (static site)
document.documentElement.classList.add('js');
document.addEventListener('click', function (e) {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href');
  if (!id || id === '#') return;
  const el = document.querySelector(id);
  if (el) {
    e.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
});

// Mobile navigation
const navToggle = document.getElementById('nav-toggle');
const mainNav = document.getElementById('main-nav');
function setNav(open) {
  document.body.classList.toggle('nav-open', open);
  if (navToggle) {
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
}
if (navToggle && mainNav) {
  navToggle.addEventListener('click', function () {
    setNav(!document.body.classList.contains('nav-open'));
  });
  mainNav.addEventListener('click', function (e) {
    const link = e.target.closest('a');
    if (link) setNav(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
      setNav(false);
      navToggle.focus();
    }
  });
  document.addEventListener('click', function (e) {
    if (!document.body.classList.contains('nav-open')) return;
    if (e.target.closest('#nav-toggle') || e.target.closest('#main-nav')) return;
    setNav(false);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 860) setNav(false);
  });
}

// Simple lightbox for gallery
document.addEventListener('click', function (e) {
  const img = e.target.closest('.gallery-item img');
  if (img) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-label', 'Image preview');
    lb.innerHTML = '<img src="' + img.src + '" alt="' + (img.alt || '') + '">';
    function closeLb() { lb.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(ev) { if (ev.key === 'Escape') closeLb(); }
    lb.addEventListener('click', closeLb);
    document.addEventListener('keydown', onKey);
    document.body.appendChild(lb);
  }
});

// Gentle reveal on scroll (respects reduced motion)
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  items.forEach(function (el) { io.observe(el); });
})();
