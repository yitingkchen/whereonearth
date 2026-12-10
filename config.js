/* ==========================================================================
   whereonearth.fashion — Central Site Configuration
   ========================================================================== */
window.SITE_CONFIG = {
  // GEE App 1: Split-View Multi-Year Comparison + Hotspot Navigator (2017-2026)
  APP1_SPLIT_COMPARE_URL:
    'https://textile-dump-detection.projects.earthengine.app/view/atacamatextiledump2017to2026',

  // GEE App 2: Crowd Sighting ("Submit a Dump") with click-to-capture lat/lon
  APP2_SUBMIT_DUMP_URL:
    'https://textile-dump-detection.projects.earthengine.app/view/atacamatextilesubmitphoto',

  // KoboToolbox Online-Only Enketo Form
  KOBO_FORM_URL: 'https://ee.kobotoolbox.org/dr1NwdWK',
  KOBO_FIELD_COORD: 'Map_click',

  // Contact Form Backend (Web3Forms)
  // No personal email is exposed in client-side code.
  CONTACT_FORM_ENDPOINT: 'https://api.web3forms.com/submit',
  WEB3FORMS_ACCESS_KEY: 'e1cfd92e-d501-4689-970e-6dbafb54d8a5',
  // Optional Cloudflare Turnstile site key for bot protection (when using Formspree/Web3Forms)
  TURNSTILE_SITE_KEY: '0x4AAAAAAGps0I_-HQKPSX6P',
  // Optional Google Analytics 4 Measurement ID (e.g. 'G-XXXXXXXXXX')
  GA_MEASUREMENT_ID: 'G-NG5MCY7BRM',
  // Optional lightweight preview passcode (set to '' to make site public)
  PREVIEW_PASSCODE: '1234',
  LINKEDIN_URL: 'https://www.linkedin.com/in/kay-chen-921b99/',
};
