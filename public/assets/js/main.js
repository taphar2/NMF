// Nuhu Mufumba Foundation - small interactions (static site)
document.addEventListener('click', function (e) {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href');
  if (!id || id === '#') return;
  const el = document.querySelector(id);
  if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
});

// Mobile navigation (replaces the old inline onclick handler)
const navToggle = document.getElementById('nav-toggle');
if (navToggle) {
  navToggle.addEventListener('click', function () {
    document.body.classList.toggle('nav-open');
  });
}

// Simple lightbox for gallery
document.addEventListener('click', function (e) {
  const img = e.target.closest('.gallery-item img');
  if (img) {
    const lb = document.createElement('div');
    lb.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;z-index:9999;padding:20px;cursor:zoom-out';
    lb.innerHTML = '<img src="' + img.src + '" alt="" style="max-width:100%;max-height:92vh;border-radius:8px;box-shadow:0 10px 40px rgba(0,0,0,.4)">';
    lb.addEventListener('click', function () { lb.remove(); });
    document.body.appendChild(lb);
  }
});
