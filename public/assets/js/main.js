// Nuhu Mufumba Foundation — client-side UI (zero dependencies, no backend calls)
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

// Shared toast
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

function copyText(value) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(value).then(
      function () { showToast('Copied: ' + value); },
      function () { showToast('Copy unavailable — please copy manually.'); }
    );
  } else {
    showToast('Copy unavailable — please copy manually.');
  }
}

// Floating round menu button + compact translucent two-column panel
(function () {
  var nav = document.getElementById('main-nav');
  var header = document.querySelector('.site-header');
  if (!nav || !header) return;

  var fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'nav-fab';
  fab.id = 'nav-toggle';
  fab.textContent = '☰';
  fab.setAttribute('aria-label', 'Open menu');
  fab.setAttribute('aria-expanded', 'false');
  fab.setAttribute('aria-controls', 'menu-panel');

  var panel = document.createElement('div');
  panel.className = 'menu-panel';
  panel.id = 'menu-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Site menu');
  panel.hidden = true;

  var head = document.createElement('div');
  head.className = 'menu-panel-head';
  head.innerHTML = '<span class="menu-panel-title">Menu</span>' +
    '<button type="button" class="menu-panel-close" aria-label="Close menu">×</button>';
  var links = document.createElement('nav');
  links.className = 'menu-panel-links';
  nav.querySelectorAll('a').forEach(function (a) {
    links.appendChild(a.cloneNode(true));
  });
  panel.appendChild(head);
  panel.appendChild(links);
  document.body.appendChild(fab);
  document.body.appendChild(panel);

  var closeBtn = panel.querySelector('.menu-panel-close');
  var lastFocus = null;
  function setMenu(open) {
    if (open) {
      panel.hidden = false;
      requestAnimationFrame(function () { panel.classList.add('open'); });
      fab.textContent = '×';
      fab.setAttribute('aria-label', 'Close menu');
      fab.setAttribute('aria-expanded', 'true');
      fab.classList.add('is-visible');
      lastFocus = document.activeElement;
      closeBtn.focus();
    } else {
      panel.classList.remove('open');
      panel.hidden = true;
      fab.textContent = '☰';
      fab.setAttribute('aria-label', 'Open menu');
      fab.setAttribute('aria-expanded', 'false');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
      updateFab();
    }
  }
  fab.addEventListener('click', function (e) {
    e.stopPropagation();
    setMenu(panel.hidden);
  });
  closeBtn.addEventListener('click', function () { setMenu(false); });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', function (e) {
    if (!panel.hidden && !panel.contains(e.target) && !fab.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (panel.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); setMenu(false); return; }
    if (e.key === 'Tab') {
      var items = panel.querySelectorAll('a[href], button:not([disabled])');
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  document.addEventListener('focusin', function (e) {
    if (e.target === fab || panel.contains(e.target)) fab.classList.add('is-visible');
  });

  // Hide on scroll down, show on scroll up; ignore moves under 10px
  var lastY = window.scrollY || 0;
  var dir = 'up';
  function updateFab() {
    var y = window.scrollY || 0;
    var delta = y - lastY;
    if (Math.abs(delta) >= 10) {
      dir = delta > 0 ? 'down' : 'up';
      lastY = y;
    }
    var desktop = window.innerWidth >= 1024;
    var headerGone = header.getBoundingClientRect().bottom <= 0;
    var forced = !panel.hidden || document.activeElement === fab || panel.contains(document.activeElement);
    var show = desktop
      ? (headerGone && (dir === 'up' || forced))
      : (forced || y <= 20 || dir === 'up');
    fab.classList.toggle('is-visible', show);
  }
  window.addEventListener('scroll', updateFab, { passive: true });
  window.addEventListener('resize', function () {
    if (window.innerWidth >= 1024 && !panel.hidden) setMenu(false);
    updateFab();
  });
  updateFab();
})();

// Floating translucent GoFundMe / WhatsApp buttons — only after the hero
(function () {
  var bar = document.getElementById('floating-actions');
  var hero = document.querySelector('.hero, .page-hero');
  if (!bar || !hero) return;
  function update(visible) {
    bar.classList.toggle('visible', visible);
    document.body.classList.toggle('has-floating', visible);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { update(!entry.isIntersecting && entry.boundingClientRect.bottom < 0); });
    }, { threshold: 0 });
    io.observe(hero);
  } else {
    window.addEventListener('scroll', function () {
      update(hero.getBoundingClientRect().bottom < 0);
    }, { passive: true });
  }
})();

// "Verify" bottom sheet — registration status, copy + toast, QR, links, share
(function () {
  var EMAIL = 'nuhumf01@gmail.com';
  var PHONE_DISPLAY = '+256 763 367 661';
  var PHONE_COPY = '+256763367661';
  var WHATSAPP = 'https://wa.me/256763367661?text=Hello%20Nuhu%20Mufumba%20Foundation%2C%20I%20would%20like%20to%20coordinate%20a%20contribution%20and%20verify%20official%20giving%20details.';
  var QR = 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=https%3A%2F%2Fwa.me%2F256763367661';

  var backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');

  var sheet = document.createElement('aside');
  sheet.className = 'verify-sheet';
  sheet.id = 'verify-sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-labelledby', 'verify-sheet-title');
  sheet.setAttribute('aria-hidden', 'true');
  sheet.innerHTML =
    '<div class="sheet-head"><h2 id="verify-sheet-title">Verify before giving</h2>' +
      '<button type="button" class="sheet-close" aria-label="Close verification details">×</button></div>' +
    '<div class="status-badge">Applied — registration pending (Uganda)</div>' +
    '<p>Nuhu Mufumba Foundation is based in Mbale, serving rural communities across the Elgon sub-region of Uganda. Formal registration is pending; please verify official channels directly with Founder &amp; Managing Director Nuhu Mufumba before giving.</p>' +
    '<div class="copy-row"><span class="copy-value">' + EMAIL + '</span>' +
      '<button type="button" class="copy-btn" data-copy="' + EMAIL + '">Copy email</button></div>' +
    '<div class="copy-row"><span class="copy-value">' + PHONE_DISPLAY + '</span>' +
      '<button type="button" class="copy-btn" data-copy="' + PHONE_COPY + '">Copy number</button></div>' +
    '<button type="button" class="copy-btn" aria-expanded="false" aria-controls="verify-qr" data-qr-toggle>Show WhatsApp QR code</button>' +
    '<div class="qr-panel" id="verify-qr" hidden><img src="' + QR + '" alt="QR code to open Nuhu Mufumba Foundation WhatsApp verification chat" width="220" height="220" loading="lazy"></div>' +
    '<div class="donate-actions"><a class="btn btn-donate" href="https://gofund.me/f3449f47e" target="_blank" rel="noopener noreferrer">Donate on GoFundMe</a>' +
      '<a class="btn btn-outline" href="' + WHATSAPP + '" target="_blank" rel="noopener noreferrer">Verify via WhatsApp</a></div>' +
    '<button type="button" class="share-btn" data-share>Share this page</button>';

  document.body.appendChild(backdrop);
  document.body.appendChild(sheet);
  var closeBtn = sheet.querySelector('.sheet-close');
  var lastFocus = null;
  function openSheet() {
    lastFocus = document.activeElement;
    backdrop.classList.add('open');
    sheet.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    sheet.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }
  function closeSheet() {
    backdrop.classList.remove('open');
    sheet.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    sheet.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-verify-open]')) { e.preventDefault(); openSheet(); return; }
    if (e.target.closest('.sheet-close') || e.target === backdrop) { closeSheet(); return; }
    var copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) { copyText(copyBtn.getAttribute('data-copy')); return; }
    var qrBtn = e.target.closest('[data-qr-toggle]');
    if (qrBtn) {
      var panel = document.getElementById('verify-qr');
      var open = qrBtn.getAttribute('aria-expanded') === 'true';
      qrBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
      qrBtn.textContent = open ? 'Show WhatsApp QR code' : 'Hide WhatsApp QR code';
      if (panel) panel.hidden = open;
      return;
    }
    if (e.target.closest('[data-share]')) { sharePage(); }
  });
  document.addEventListener('keydown', function (e) {
    if (!sheet.classList.contains('open')) return;
    if (e.key === 'Escape') { closeSheet(); return; }
    if (e.key === 'Tab') {
      var items = sheet.querySelectorAll('a[href], button:not([disabled])');
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();

// Web Share API with copy-link fallback
function sharePage() {
  var data = { title: document.title, url: window.location.href };
  if (navigator.share) {
    navigator.share(data).catch(function (err) {
      if (err && err.name === 'AbortError') return;
      copyText(data.url);
    });
  } else {
    copyText(data.url);
  }
}

// Gallery: tap to enlarge + swipe / arrow navigation
(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll('.gallery-item img'));
  if (!items.length) return;
  var index = 0;
  var lb = null;

  function render() {
    var img = items[index];
    lb.querySelector('img').src = img.currentSrc || img.src;
    lb.querySelector('img').alt = img.alt || '';
    lb.querySelector('.lightbox-caption').textContent = (index + 1) + ' / ' + items.length + (img.alt ? ' — ' + img.alt : '');
  }
  function step(delta) {
    index = (index + delta + items.length) % items.length;
    render();
  }
  function closeLb() {
    if (!lb) return;
    lb.remove();
    lb = null;
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
  }
  function onKey(e) {
    if (!lb) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  }
  document.addEventListener('click', function (e) {
    var hit = e.target.closest('.gallery-item');
    if (!hit) return;
    var img = hit.querySelector('img');
    index = items.indexOf(img);
    if (index < 0) return;
    lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML = '<button type="button" class="lightbox-close" aria-label="Close photo">×</button>' +
      '<button type="button" class="lightbox-nav lightbox-prev" aria-label="Previous photo">‹</button>' +
      '<img alt="">' +
      '<button type="button" class="lightbox-nav lightbox-next" aria-label="Next photo">›</button>' +
      '<p class="lightbox-caption"></p>';
    document.body.appendChild(lb);
    document.body.style.overflow = 'hidden';
    render();
    lb.querySelector('.lightbox-close').focus();
    document.addEventListener('keydown', onKey);
  });
  document.addEventListener('click', function (e) {
    if (!lb) return;
    if (e.target.closest('.lightbox-close') || e.target === lb) { closeLb(); return; }
    if (e.target.closest('.lightbox-prev')) step(-1);
    if (e.target.closest('.lightbox-next')) step(1);
  });
  var startX = null;
  document.addEventListener('touchstart', function (e) {
    if (!lb || e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!lb || startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
  }, { passive: true });
})();

// Reels on Gallery load only when tapped
(function () {
  function loadInstagramSdk() {
    if (window.instgrm && window.instgrm.Embeds) {
      window.instgrm.Embeds.process();
      return;
    }
    if (document.getElementById('instagram-embed-sdk')) return;
    var s = document.createElement('script');
    s.id = 'instagram-embed-sdk';
    s.async = true;
    s.src = 'https://www.instagram.com/embed.js';
    s.onload = function () { if (window.instgrm && window.instgrm.Embeds) window.instgrm.Embeds.process(); };
    document.body.appendChild(s);
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-reel]');
    if (!btn) return;
    var id = btn.getAttribute('data-reel');
    var num = btn.getAttribute('aria-label').match(/Reel (\d)/);
    var n = num ? num[1] : '1';
    var wrap = document.createElement('div');
    wrap.className = 'ig-embed';
    wrap.innerHTML = '<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/reel/' + id + '/?utm_source=ig_embed&amp;utm_campaign=loading" data-instgrm-version="14">' +
      '<p><a href="https://www.instagram.com/reel/' + id + '/" target="_blank" rel="noopener noreferrer">Watch Feeding Outreach Reel ' + n + ' on Instagram</a></p></blockquote>';
    btn.replaceWith(wrap);
    loadInstagramSdk();
  });
})();

// Programs: pillar filters and expandable program details
(function () {
  var filters = document.querySelectorAll('[data-explorer-filter]');
  if (!filters.length) return;
  var cards = document.querySelectorAll('[data-explorer-card]');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-explorer-filter');
      filters.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      cards.forEach(function (card) {
        var pillars = (card.getAttribute('data-pillars') || '').split(/\s+/);
        card.classList.toggle('is-hidden', key !== 'all' && pillars.indexOf(key) === -1);
      });
    });
  });
  document.querySelectorAll('[data-explorer-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (!panel) return;
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      panel.hidden = open;
    });
  });
})();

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
