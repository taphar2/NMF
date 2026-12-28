// Client-side form states for the static NMF site.
// Contact form posts directly to Web3Forms from the browser (Web3Forms free keys do not allow server-side posting from Cloudflare Functions).
// Set the public Web3Forms access key below (dashboard: web3forms.com). This key is intentionally public/client-side.
(function () {
  var WEB3FORMS_ACCESS_KEY = 'cb2082f0-12b2-4c54-8bc5-59309aad2ba3'; // Paste the public Web3Forms access key for nuhumf01@gmail.com here.
  var WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

  const form = document.getElementById('contact-form');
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
      const phone = (data.phone || '').trim();
      const subject = (data.subject || '').trim();
      const website = (data.website || '').trim();

      if (!name || !message) {
        show('Please enter your name and message.', 'error');
        return;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        show('Please enter a valid email address.', 'error');
        return;
      }

      const mail = document.querySelector('.footer-contact a[href^="mailto:"]');
      const direct = mail && mail.getAttribute('href') ? ' You can email us directly instead.' : '';
      if (!WEB3FORMS_ACCESS_KEY) {
        show('The contact form is not configured yet.' + direct, 'error');
        return;
      }

      button.disabled = true;
      show('Sending your message…', 'info');
      try {
        const response = await fetch(WEB3FORMS_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            name: name,
            email: email,
            phone: phone,
            subject: subject || 'Website enquiry',
            message: message,
            from: name,
            botcheck: website
          })
        });
        let result = {};
        try { result = await response.json(); } catch (e) { /* non-JSON response */ }
        if (!response.ok || result.success === false) {
          throw new Error(result.message || 'Your message could not be sent right now. Please try again later.');
        }
        form.reset();
        show('Thank you. Your message has been received. We will get back to you soon.', 'success');
      } catch (err) {
        show((err && err.message ? err.message : 'Your message could not be sent right now. Please try again later.') + direct, 'error');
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
