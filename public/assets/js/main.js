// Nuhu Mufumba Foundation — client-side interactions (zero dependencies, no backend calls)
document.documentElement.classList.add('js');

var reduceMotion = function () {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

// Smooth anchor scrolling (respects reduced motion)
document.addEventListener('click', function (e) {
  var a = e.target.closest('a[href^="#"]');
  if (!a) return;
  var id = a.getAttribute('href');
  if (!id || id === '#') return;
  var el = document.querySelector(id);
  if (el) {
    e.preventDefault();
    el.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
  }
});

// Sticky header condenses subtly on scroll
var header = document.querySelector('.site-header');
function syncHeader() {
  if (header) header.classList.toggle('scrolled', window.scrollY > 24);
}
window.addEventListener('scroll', syncHeader, { passive: true });
syncHeader();

// Mobile navigation
var navToggle = document.getElementById('nav-toggle');
var mainNav = document.getElementById('main-nav');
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
    if (e.target.closest('a')) setNav(false);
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

// Gallery lightbox
document.addEventListener('click', function (e) {
  var img = e.target.closest('.gallery-item img');
  if (!img) return;
  var lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-label', 'Image preview');
  lb.innerHTML = '<img src="' + img.src + '" alt="' + (img.alt || '') + '">';
  function closeLb() { lb.remove(); document.removeEventListener('keydown', onKey); }
  function onKey(ev) { if (ev.key === 'Escape') closeLb(); }
  lb.addEventListener('click', closeLb);
  document.addEventListener('keydown', onKey);
  document.body.appendChild(lb);
});

// Gentle scroll reveals
(function () {
  var items = document.querySelectorAll('.reveal');
  if (!items.length) return;
  if (reduceMotion() || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  items.forEach(function (el) { io.observe(el); });
})();

// Programme Explorer: filterable pillars + expandable details
(function () {
  var filters = document.querySelectorAll('[data-explorer-filter]');
  var cards = document.querySelectorAll('[data-explorer-card]');
  if (!filters.length || !cards.length) return;

  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-explorer-filter');
      filters.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      cards.forEach(function (card) {
        var tags = (card.getAttribute('data-pillars') || '').split(/\s+/);
        var match = value === 'all' || tags.indexOf(value) !== -1;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  document.querySelectorAll('[data-explorer-toggle]').forEach(function (toggle) {
    var card = toggle.closest('[data-explorer-card]');
    var details = card && card.querySelector('.explorer-details');
    if (!details) return;
    var extra = card ? card.querySelector('[data-explorer-extra]') : null;
    // Progressive enhancement: content is visible without JS, collapsed on demand with JS.
    details.hidden = true;
    if (extra) extra.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Explore this pillar';
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
      toggle.textContent = open ? 'Explore this pillar' : 'Show less';
      details.hidden = open;
      if (extra) extra.hidden = open;
    });
  });
})();

// "Verify Before Giving" drawer — fully client-side
(function () {
  var EMAIL = 'nuhumf01@gmail.com';
  var PHONE_DISPLAY = '+256 763 367 661';
  var PHONE_COPY = '+256763367661';
  var WHATSAPP_PREFLILL = 'https://wa.me/256763367661?text=Hello%20Nuhu%20Mufumba%20Foundation%2C%20I%20would%20like%20to%20coordinate%20a%20contribution%20and%20verify%20official%20giving%20details.';
  var QR = 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=https%3A%2F%2Fwa.me%2F256763367661';

  var backdrop = document.createElement('div');
  backdrop.className = 'drawer-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');

  var drawer = document.createElement('aside');
  drawer.className = 'verify-drawer';
  drawer.id = 'verify-drawer';
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-modal', 'true');
  drawer.setAttribute('aria-labelledby', 'verify-drawer-title');
  drawer.setAttribute('aria-hidden', 'true');
  drawer.innerHTML =
    '<div class="drawer-head">' +
      '<div><span class="eyebrow">Accountability</span><h2 id="verify-drawer-title">Verify Before Giving</h2></div>' +
      '<button type="button" class="drawer-close" aria-label="Close verification details">×</button>' +
    '</div>' +
    '<div class="drawer-body">' +
      '<div class="status-badge"><span class="status-dot" aria-hidden="true"></span>Applied — registration pending (Uganda)</div>' +
      '<p>Nuhu Mufumba Foundation (NMF) is based in Mbale, Uganda, serving rural communities throughout the Elgon sub-region. Formal registration is currently pending; please contact Founder &amp; Managing Director Nuhu Mufumba directly to verify official channels before giving.</p>' +
      '<div class="drawer-block">' +
        '<h3>Email</h3>' +
        '<div class="copy-row"><span class="copy-value">' + EMAIL + '</span>' +
        '<button type="button" class="copy-btn" data-copy="' + EMAIL + '">Copy email</button></div>' +
        '<p class="small-note"><a href="mailto:' + EMAIL + '">Send an email</a></p>' +
      '</div>' +
      '<div class="drawer-block">' +
        '<h3>Phone / WhatsApp</h3>' +
        '<div class="copy-row"><span class="copy-value">' + PHONE_DISPLAY + '</span>' +
        '<button type="button" class="copy-btn" data-copy="' + PHONE_COPY + '">Copy number</button></div>' +
        '<button type="button" class="copy-btn qr-toggle" aria-expanded="false" aria-controls="verify-qr">Show WhatsApp QR code</button>' +
        '<div class="qr-panel" id="verify-qr" hidden><img src="' + QR + '" alt="QR code to open Nuhu Mufumba Foundation WhatsApp verification chat" width="220" height="220" loading="lazy"></div>' +
      '</div>' +
      '<div class="drawer-actions">' +
        '<a class="btn btn-primary" href="https://gofund.me/f3449f47e" target="_blank" rel="noopener noreferrer">Donate on GoFundMe</a>' +
        '<a class="btn btn-outline" href="' + WHATSAPP_PREFLILL + '" target="_blank" rel="noopener noreferrer">Verify via WhatsApp</a>' +
      '</div>' +
    '</div>';

  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);

  var toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
  var toastTimer;
  function showToast(text) {
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2400);
  }

  var lastFocus = null;
  function openDrawer() {
    lastFocus = document.activeElement;
    backdrop.classList.add('open');
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    var closeBtn = drawer.querySelector('.drawer-close');
    if (closeBtn) closeBtn.focus();
  }
  function closeDrawer() {
    backdrop.classList.remove('open');
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-verify-open]')) {
      e.preventDefault();
      openDrawer();
      return;
    }
    if (e.target.closest('.drawer-close') || e.target === backdrop) {
      closeDrawer();
      return;
    }
    var copy = e.target.closest('[data-copy]');
    if (copy) {
      var value = copy.getAttribute('data-copy');
      var done = function () { showToast('Copied: ' + value); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done, function () {
          showToast('Copy failed — please select and copy manually.');
        });
      } else {
        showToast('Copy unavailable — please select and copy manually.');
      }
      return;
    }
    var qrBtn = e.target.closest('.qr-toggle');
    if (qrBtn) {
      var panel = document.getElementById('verify-qr');
      var open = qrBtn.getAttribute('aria-expanded') === 'true';
      qrBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
      qrBtn.textContent = open ? 'Show WhatsApp QR code' : 'Hide WhatsApp QR code';
      if (panel) panel.hidden = open;
    }
  });

  document.addEventListener('keydown', function (e) {
    if (!drawer.classList.contains('open')) return;
    if (e.key === 'Escape') { closeDrawer(); return; }
    if (e.key === 'Tab') {
      var focusable = drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
