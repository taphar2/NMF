// Client-side form states for the static NMF site.
// The contact form posts JSON to /api/contact, a Cloudflare Pages Function.
(function () {
  const form = document.getElementById('contact-form');
 var WEB3FORMS_ACCESS_KEY = 'cb2082f0-12b2-4c54-8bc5-59309aad2ba3';
  if (form) {
    const status = document.getElementById('form-status');
    const button = form.querySelector('button[type="submit"]');

    function show(message, kind) {
      status.className = 'alert alert-' + kind;
      status.textContent = message;
    }

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      status.textContent = '';
      status.className = '';

      const data = Object.fromEntries(new FormData(form).entries());
      const name = (data.name || '').trim();
      const message = (data.message || '').trim();
      const email = (data.email || '').trim();

      if (!name || !message) {
        show('Please enter your name and message.', 'error');
        return;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        show('Please enter a valid email address.', 'error');
        return;
      }

      button.disabled = true;
      show('Sending your message…', 'info');
      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, phone: data.phone || '', subject: data.subject || '', message, website: data.website || '' })
        });
        let result = {};
        try { result = await response.json(); } catch (e) { /* non-JSON response */ }
        if (!response.ok) throw new Error(result.message || 'Your message could not be sent right now.');
        form.reset();
        show(result.message || 'Thank you. Your message has been received.', 'success');
      } catch (err) {
        const mail = document.querySelector('.footer-contact a[href^="mailto:"]');
        const direct = mail && mail.getAttribute('href') ? ' You can email us directly instead.' : '';
        show((err && err.message ? err.message : 'Your message could not be sent.') + direct, 'error');
      } finally {
        button.disabled = false;
      }
    });
  }

  // Preserve the old donate.php?appeal=... links on the static donate page.
  const appeal = new URLSearchParams(window.location.search).get('appeal');
  const firstMethod = document.querySelector('.donate-method');
  if (appeal && firstMethod) {
    const note = document.createElement('div');
    note.className = 'alert alert-info';
    note.textContent = 'You selected: ' + appeal.slice(0, 120) + '. Please mention this appeal as your reference.';
    firstMethod.parentNode.insertBefore(note, firstMethod);
  }
})();
