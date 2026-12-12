(() => {
  'use strict';

  const measurementId = document.querySelector('meta[name="ga-measurement-id"]')?.content;
  if (!/^G-[A-Z0-9]+$/.test(measurementId || '')) return;

  const preferenceKey = 'superh0ng-analytics';
  const disableKey = 'ga-disable-' + measurementId;
  const notice = document.getElementById('analytics-notice');
  const settings = document.getElementById('analytics-settings');
  const decline = document.getElementById('analytics-deny');
  let preference;
  let tagStarted = false;
  let openedFromSettings = false;
  try { preference = localStorage.getItem(preferenceKey); } catch { /* Use an in-page preference if storage is unavailable. */ }

  const startTag = () => {
    window[disableKey] = false;
    if (tagStarted) return;
    tagStarted = true;

    const pageUrl = new URL(location.href);
    const fromCraigslist = pageUrl.searchParams.get('utm_source') === 'craigslist';
    pageUrl.search = fromCraigslist ? 'utm_source=craigslist&utm_medium=classified&utm_campaign=seoul_help' : '';
    pageUrl.hash = '';
    const referrer = document.referrer ? new URL(document.referrer).origin : '';

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', measurementId, {
      page_location: pageUrl.href,
      page_referrer: referrer,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(script);
  };

  const updatePreference = value => {
    preference = value;
    try { localStorage.setItem(preferenceKey, value); } catch { /* The choice still applies to the current page. */ }
    const returnFocus = notice.contains(document.activeElement);
    notice.hidden = true;
    settings.setAttribute('aria-expanded', 'false');
    if (value === 'allow') startTag();
    else window[disableKey] = true;
    if (returnFocus) {
      const target = openedFromSettings ? settings : document.getElementById('main');
      target.focus();
    }
    openedFromSettings = false;
  };

  window.recordContactAction = method => {
    if (preference === 'allow' && (method === 'email_link' || method === 'email_draft')) {
      window.gtag('event', 'contact_click', { contact_method: method });
    }
  };

  settings.hidden = false;
  settings.addEventListener('click', () => {
    openedFromSettings = true;
    notice.hidden = false;
    settings.setAttribute('aria-expanded', 'true');
    notice.scrollIntoView({ block: 'nearest' });
    decline.focus({ preventScroll: true });
  });
  decline.addEventListener('click', () => updatePreference('deny'));
  document.getElementById('analytics-allow').addEventListener('click', () => updatePreference('allow'));

  if (preference === 'allow') startTag();
  else if (preference !== 'deny') {
    notice.hidden = false;
    settings.setAttribute('aria-expanded', 'true');
  }
})();
