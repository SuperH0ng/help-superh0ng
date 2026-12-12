(() => {
  'use strict';
  const profile = window.HELPER_PROFILE || {};
  const byId = id => document.getElementById(id);
  const safeUrl = raw => {
    if (!raw) return null;
    try { const url = new URL(raw); return url.protocol === 'https:' ? url.href : null; }
    catch { return null; }
  };
  const email = typeof profile.email === 'string' && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(profile.email) ? profile.email : null;
  const contact = safeUrl(profile.contactUrl);
  const ready = Boolean(profile.openForRequests && profile.name && profile.area && profile.languages && (email || contact));
  [['profile-name', profile.name], ['profile-area', profile.area], ['profile-languages', profile.languages], ['profile-bio', profile.bio]].forEach(([id, value]) => { if (value) byId(id).textContent = value; });
  if (profile.name) byId('about-title').textContent = `Hi, I'm ${profile.name}.`;
  const photo = safeUrl(profile.photoUrl);
  if (photo) {
    const image = byId('profile-photo');
    image.addEventListener('load', () => { image.hidden = false; byId('portrait-placeholder').hidden = true; });
    image.src = photo;
  }
  if (ready) {
    byId('draft-notice').hidden = true;
    byId('contact-note').textContent = email ? 'Email me in English or Korean. Fill out the form to open a draft, then send it from your email app.' : 'Use the form to prepare a message with the details I’ll need.';
    if (email) {
      const link = byId('public-email');
      link.href = 'mailto:' + email;
      link.textContent = email;
      link.addEventListener('click', () => window.recordContactAction?.('email_link'));
      byId('email-contact').hidden = false;
      byId('copy-email').addEventListener('click', async () => {
        const status = byId('email-status');
        try {
          await navigator.clipboard.writeText(email);
          status.textContent = 'Email address copied.';
        } catch {
          const range = document.createRange();
          range.selectNodeContents(link);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          status.textContent = 'Copy the selected email address using your keyboard or device menu.';
        }
      });
    }
    if (contact) {
      const link = byId('direct-contact'); link.href = contact; link.textContent = profile.contactLabel || 'Contact me'; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.hidden = false;
    }
  }
  const task = byId('task');
  const requestForm = byId('request-form');
  const requestResult = byId('request-result');
  const requestMessage = byId('request-message');
  const requestStatus = byId('request-status');
  byId('open-request-email').hidden = !(ready && email);

  document.querySelectorAll('[data-task]').forEach(button => button.addEventListener('click', () => {
    if (!task.value.trim()) task.value = button.dataset.task;
    requestResult.hidden = true;
    requestStatus.textContent = '';
    byId('request').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    task.focus({ preventScroll: true });
  }));
  task.addEventListener('input', () => task.setCustomValidity(''));
  requestForm.addEventListener('input', () => {
    requestResult.hidden = true;
    requestStatus.textContent = '';
  });
  requestForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!task.value.trim()) {
      task.setCustomValidity('Please describe what you need help with.');
      task.reportValidity();
      return;
    }
    task.setCustomValidity('');
    const message = [profile.name ? `Hi ${profile.name},` : 'Hi,', '', "I'd like to ask about help in Korea.", '', `Task: ${task.value.trim()}`, `Location: ${byId('location').value.trim() || 'To discuss'}`, `Deadline (Korea time): ${byId('deadline').value.trim() || 'To discuss'}`, `Budget / details: ${byId('budget').value.trim() || 'To discuss'}`, '', 'Please let me know whether this is feasible and quote your service fee separately from any purchases or expenses.'].join('\n');
    requestMessage.value = message;
    requestResult.hidden = true;
    if (ready && email && event.submitter?.id !== 'copy-request') {
      const link = byId('email-request');
      link.href = `mailto:${email}?subject=${encodeURIComponent('Help in Korea — task enquiry')}&body=${encodeURIComponent(message)}`;
      requestStatus.textContent = 'Send the draft from your email app. You can also copy your request here.';
      window.recordContactAction?.('email_draft');
      link.click();
      return;
    }

    try {
      await navigator.clipboard.writeText(message);
      requestStatus.textContent = 'Request copied. Paste it into an email or message to send it.';
    } catch {
      requestResult.hidden = false;
      requestMessage.focus();
      requestMessage.select();
      requestStatus.textContent = 'Copy the selected request and send it by email or message.';
    }
  });
})();
