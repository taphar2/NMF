// Cloudflare Pages Function: /api/contact
// Reads delivery settings from Pages environment variables. No secrets are stored in the repo.
const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8' }
});

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function onRequestPost({ env, request }) {
  let payload;
  try {
    payload = await request.json();
  } catch (e) {
    return json({ message: 'Invalid request.' }, 400);
  }

  // Honeypot: silently accept spam submissions.
  if (payload.website) return json({ message: 'Thank you. Your message has been received.' });

  const name = String(payload.name || '').trim();
  const email = String(payload.email || '').trim();
  const phone = String(payload.phone || '').trim();
  const subject = String(payload.subject || '').trim();
  const message = String(payload.message || '').trim();

  if (!name || !message || name.length > 120 || message.length > 5000) {
    return json({ message: 'Please enter your name and a message (max 5000 characters).' }, 400);
  }
  if (email && (!validEmail(email) || email.length > 180)) {
    return json({ message: 'Please enter a valid email address.' }, 400);
  }

  const provider = String(env.FORMS_PROVIDER || 'web3forms').toLowerCase();
  const accessKey = String(env.FORMS_ACCESS_KEY || '').trim();
  const endpoint = String(env.FORMS_ENDPOINT || (provider === 'web3forms' ? 'https://api.web3forms.com/submit' : '')).trim();
  const toEmail = String(env.CONTACT_TO_EMAIL || '').trim();

  if (!endpoint) {
    const fallback = toEmail ? ' Please email ' + toEmail + ' instead.' : '';
    return json({ message: 'The contact form is not configured yet.' + fallback }, 503);
  }

  let outbound;
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };

  if (provider === 'web3forms') {
    if (!accessKey) return json({ message: 'The contact form is not configured yet.' }, 503);
    outbound = { access_key: accessKey, name, email, phone, subject: subject || 'Website enquiry', message, from: name };
  } else if (provider === 'formspree') {
    if (accessKey) headers.Authorization = 'Bearer ' + accessKey;
    outbound = { name, email, phone, subject: subject || 'Website enquiry', message };
  } else {
    if (accessKey) headers.Authorization = 'Bearer ' + accessKey;
    outbound = { name, email, phone, subject, message, to: toEmail };
  }

  try {
    const delivery = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(outbound)
    });
    if (!delivery.ok) {
      return json({ message: 'Your message could not be sent right now. Please try again later.' }, 502);
    }
    return json({ message: 'Thank you. Your message has been received. We will get back to you soon.' });
  } catch (e) {
    return json({ message: 'Your message could not be sent right now. Please try again later.' }, 502);
  }
}
