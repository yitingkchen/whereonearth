/* ==========================================================================
   whereonearth.fashion — Central Site Configuration
   ========================================================================== */
window.SITE_CONFIG = {
  // GEE App 1: Split-View Multi-Year Comparison + Hotspot Navigator (2017-2026)
  APP1_SPLIT_COMPARE_URL:
    'https://textile-dump-detection.projects.earthengine.app/view/acatamatextilesplitview17to26',

  // GEE App 2: Crowd Sighting ("Submit a Dump") with click-to-capture lat/lon
  APP2_SUBMIT_DUMP_URL:
    'https://textile-dump-detection.projects.earthengine.app/view/atacamatextilesubmitphoto',

  // KoboToolbox Online-Only Enketo Form
  KOBO_FORM_URL: 'https://ee.kobotoolbox.org/dr1NwdWK',
  KOBO_FIELD_COORD: 'Map_click',

  // Contact Form Backend (e.g., Formspree https://formspree.io/f/your_id or Web3Forms)
  // Recommended over exposing a raw email address on a static site to prevent scraper spam.
  CONTACT_FORM_ENDPOINT: '',
  // Optional Cloudflare Turnstile site key for bot protection (when using Formspree/Web3Forms)
  TURNSTILE_SITE_KEY: '',
  CONTACT_EMAIL: '',
  GITHUB_REPO_URL: 'https://github.com/yitingkchen/gee-atacama-detect',
};
