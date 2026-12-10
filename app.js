/* ==========================================================================
   whereonearth.fashion — Application Logic (3-Page Routing & Service Wiring)
   ========================================================================== */

const CFG = window.SITE_CONFIG || {};
const PAGE_LOAD_TS = Date.now();

// 1. Initialize External Links & Embeds from config.js
function loadGeeApp(which) {
  if (which === 'app1' && CFG.APP1_SPLIT_COMPARE_URL) {
    const gate = document.getElementById('app1-click-gate');
    const iframe = document.getElementById('gee-app-iframe');
    if (gate) gate.style.display = 'none';
    if (iframe) {
      iframe.src = CFG.APP1_SPLIT_COMPARE_URL;
      iframe.style.display = 'block';
    }
  } else if (which === 'app2' && CFG.APP2_SUBMIT_DUMP_URL) {
    const gate = document.getElementById('app2-click-gate');
    const iframe = document.getElementById('app2-live-iframe');
    if (gate) gate.style.display = 'none';
    if (iframe) {
      iframe.src = CFG.APP2_SUBMIT_DUMP_URL;
      iframe.style.display = 'block';
    }
  }
}

function initSiteWiring() {
  const app1Link = document.getElementById('link-app1-external');
  if (CFG.APP1_SPLIT_COMPARE_URL && app1Link) {
    app1Link.href = CFG.APP1_SPLIT_COMPARE_URL;
  }

  const linkedinLink = document.getElementById('link-linkedin');
  if (linkedinLink && CFG.LINKEDIN_URL && CFG.LINKEDIN_URL !== '[INSERT_LINKEDIN_URL]') {
    linkedinLink.href = CFG.LINKEDIN_URL;
  }

  // Page 2: KoboToolbox & GEE App 2 (click-gated)
  const koboIframe = document.getElementById('kobo-live-iframe');
  if (koboIframe && CFG.KOBO_FORM_URL) {
    koboIframe.src = CFG.KOBO_FORM_URL;
  }

  const app2Gate = document.getElementById('app2-click-gate');
  const app2Pending = document.getElementById('app2-pending-notice');
  if (app2Gate || app2Pending) {
    if (CFG.APP2_SUBMIT_DUMP_URL) {
      if (app2Gate) app2Gate.style.display = 'flex';
      if (app2Pending) app2Pending.style.display = 'none';
      setReportMode('app2');
    } else {
      setReportMode('kobo');
    }
  }

  // Optional Cloudflare Turnstile widget for Contact form
  if (CFG.TURNSTILE_SITE_KEY) {
    const container = document.getElementById('turnstile-container');
    if (container) {
      const widget = document.createElement('div');
      widget.className = 'cf-turnstile';
      widget.setAttribute('data-sitekey', CFG.TURNSTILE_SITE_KEY);
      widget.setAttribute('data-theme', 'dark');
      container.appendChild(widget);

      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  }

  // Optional Google Analytics 4 (loads across all pages when GA_MEASUREMENT_ID is set)
  if (CFG.GA_MEASUREMENT_ID) {
    const gaId = CFG.GA_MEASUREMENT_ID.trim();
    if (gaId) {
      const gaScript = document.createElement('script');
      gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      gaScript.async = true;
      document.head.appendChild(gaScript);

      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag() {
        window.dataLayer.push(arguments);
      };
      window.gtag('js', new Date());
      window.gtag('config', gaId);
    }
  }
}

// 2. Three-Page View Switching ('home' | 'report' | 'contact')
function closeMobileNavs() {
  document.querySelectorAll('.nav-links.is-open').forEach((el) => el.classList.remove('is-open'));
}

function toggleMobileNav(btnEl) {
  const nav = btnEl.closest('.sticky-nav');
  const links = nav ? nav.querySelector('.nav-links') : null;
  if (links) links.classList.toggle('is-open');
}

function switchPage(pageId) {
  closeMobileNavs();
  if (pageId === 'report') {
    window.location.href = 'report.html';
  } else if (pageId === 'contact') {
    window.location.href = 'contact.html';
  } else if (!document.getElementById('page-home')) {
    window.location.href = 'index.html';
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function navigateToSection(sectionId) {
  closeMobileNavs();
  const target = document.getElementById(sectionId);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    window.location.href = `index.html#${sectionId}`;
  }
}

function syncRouteFromHash() {
  const hash = window.location.hash.replace('#', '');
  if (hash === 'report') {
    window.location.href = 'report.html';
  } else if (hash === 'contact') {
    window.location.href = 'contact.html';
  }
}

window.addEventListener('hashchange', syncRouteFromHash);

// 3. Sticky Nav Pinned State Detection on Page 1
const stickyNav = document.getElementById('main-sticky-nav');
window.addEventListener('scroll', () => {
  if (!stickyNav) return;
  const rect = stickyNav.getBoundingClientRect();
  stickyNav.classList.toggle('is-pinned', rect.top <= 1);
});

// 3b. About Section: Before/After Filtering 1:1 Comparison Slider
(function initFilterCompareSlider() {
  const slider = document.getElementById('filter-compare-slider');
  if (!slider) return;

  let currentPct = 50;
  let dragging = false;

  function setPct(pct) {
    currentPct = Math.max(0, Math.min(100, pct));
    slider.style.setProperty('--pos', `${currentPct.toFixed(2)}%`);
    slider.setAttribute('aria-valuenow', String(Math.round(currentPct)));
  }

  function updateFromClientX(clientX) {
    const rect = slider.getBoundingClientRect();
    if (!rect.width) return;
    setPct(((clientX - rect.left) / rect.width) * 100);
  }

  slider.addEventListener('pointerdown', (e) => {
    dragging = true;
    slider.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  });

  slider.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  });

  slider.addEventListener('pointerup', (e) => {
    dragging = false;
    if (slider.hasPointerCapture(e.pointerId)) {
      slider.releasePointerCapture(e.pointerId);
    }
  });

  slider.addEventListener('pointercancel', () => {
    dragging = false;
  });

  slider.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPct(currentPct - step);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPct(currentPct + step);
    }
  });
})();

// 4. Page 2: Report Mode Toggle (GEE App 2 vs. Direct KoboToolbox Form)
function setReportMode(mode) {
  const isEs = document.documentElement.lang === 'es';
  const koboPanel = document.getElementById('report-kobo-panel');
  const app2Panel = document.getElementById('report-app2-panel');
  const btnKobo = document.getElementById('btn-report-kobo');
  const btnApp2 = document.getElementById('btn-report-app2');
  const extLink = document.getElementById('link-report-external');
  const titleEl = document.getElementById('report-panel-title');

  if (mode === 'app2') {
    koboPanel.style.display = 'none';
    app2Panel.style.display = 'block';
    btnKobo.classList.remove('active');
    btnApp2.classList.add('active');
    if (titleEl) {
      titleEl.textContent = isEs
        ? 'Mapa de Posibles Vertederos 2026 (GEE App 2)'
        : '2026 Potential Dumps Map (GEE App 2)';
    }
    if (extLink) {
      extLink.href = CFG.APP2_SUBMIT_DUMP_URL || CFG.KOBO_FORM_URL || '#';
      extLink.style.display = CFG.APP2_SUBMIT_DUMP_URL ? 'inline-flex' : 'none';
    }
  } else {
    app2Panel.style.display = 'none';
    koboPanel.style.display = 'block';
    btnApp2.classList.remove('active');
    btnKobo.classList.add('active');
    if (titleEl) {
      titleEl.textContent = isEs
        ? 'Formulario KoboToolbox de Coordenadas y Foto'
        : 'KoboToolbox Geopoint & Photo Form';
    }
    if (extLink) {
      extLink.href = CFG.KOBO_FORM_URL || '#';
      extLink.style.display = 'inline-flex';
    }
  }
}

// 7. Page 3: Contact Form Handler with Anti-Spam Checks
async function handleContactSubmit(event) {
  event.preventDefault();
  const isEs = document.documentElement.lang === 'es';
  const statusEl = document.getElementById('contact-status');
  const botcheckEl = document.getElementById('contact-website');
  const isBot = botcheckEl ? (botcheckEl.type === 'checkbox' ? botcheckEl.checked : Boolean(botcheckEl.value)) : false;
  const name = document.getElementById('contact-name').value.trim();
  const email = document.getElementById('contact-email').value.trim();
  const message = document.getElementById('contact-message').value.trim();

  // Bot trap 1: hidden honeypot field triggered
  if (isBot) {
    return;
  }

  // Bot trap 2: instant automated submission (< 2s after page load)
  if (Date.now() - PAGE_LOAD_TS < 2000) {
    statusEl.style.display = 'block';
    statusEl.style.color = '#f87171';
    statusEl.textContent = isEs
      ? 'Por favor espera un momento antes de enviar.'
      : 'Please wait a moment before submitting.';
    return;
  }

  statusEl.style.display = 'block';

  if (CFG.CONTACT_FORM_ENDPOINT) {
    statusEl.style.color = 'var(--text-secondary)';
    statusEl.textContent = isEs ? 'Enviando mensaje...' : 'Sending message...';
    const payload = {
      name,
      email,
      message,
      botcheck: false,
      subject: 'New inquiry from whereonearth.fashion',
      from_name: 'whereonearth.fashion Contact Form',
    };
    if (CFG.WEB3FORMS_ACCESS_KEY) {
      payload.access_key = CFG.WEB3FORMS_ACCESS_KEY;
    }
    const turnstileToken = event.target.querySelector('[name="cf-turnstile-response"]')?.value;
    if (turnstileToken) {
      payload['cf-turnstile-response'] = turnstileToken;
    }

    try {
      const res = await fetch(CFG.CONTACT_FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || data.success === false) {
        throw new Error(data.message || 'Request failed');
      }
      statusEl.style.color = 'var(--accent-secondary)';
      statusEl.textContent = isEs
        ? '✓ ¡Mensaje enviado! Gracias por escribir.'
        : '✓ Message sent! Thank you for reaching out.';
      event.target.reset();
    } catch (err) {
      statusEl.style.color = '#f87171';
      statusEl.textContent = isEs
        ? 'No se pudo enviar el mensaje en este momento. Por favor conéctate por LinkedIn.'
        : 'Could not send message right now. Please connect on LinkedIn instead.';
    }
    return;
  }

  statusEl.style.color = 'var(--accent-cta)';
  statusEl.textContent = isEs
    ? 'El formulario aún no está configurado. Por favor contáctame por LinkedIn.'
    : 'Contact form endpoint not configured yet. Please connect via LinkedIn.';
}

// 6. Preserve Current Section When Switching Language (EN <-> ES)
function getCurrentHomeSectionId() {
  const sectionIds = [
    'section-challenges',
    'technical-limits',
    'atacama-emergent',
    'atacama-compare',
    'atacama-trend',
    'section-atacama',
    'section-about',
  ];
  for (const id of sectionIds) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= 180) {
      return id;
    }
  }
  return '';
}

function initLanguageSwitcher() {
  if (!document.getElementById('page-home')) return;
  document.querySelectorAll('.lang-switch a').forEach((link) => {
    link.addEventListener('click', (e) => {
      const sectionId = getCurrentHomeSectionId();
      if (!sectionId) return;
      e.preventDefault();
      const baseHref = link.getAttribute('href').split('#')[0];
      window.location.href = `${baseHref}#${sectionId}`;
    });
  });
}

// 7. Lightweight Preview Passcode Gate (controlled via CFG.PREVIEW_PASSCODE)
function initPreviewGate() {
  const code = (CFG.PREVIEW_PASSCODE || '').trim();
  if (!code) return;
  try {
    if (sessionStorage.getItem('woe_preview_unlocked') === '1') return;
  } catch (_) {}

  const isEs = document.documentElement.lang === 'es';
  const overlay = document.createElement('div');
  overlay.className = 'preview-gate-overlay';
  overlay.innerHTML = `
    <form class="preview-gate-card">
      <span class="cp-card-tag mono">${isEs ? 'VISTA PREVIA PRIVADA' : 'PRIVATE PREVIEW'}</span>
      <h2>whereonearth.fashion</h2>
      <p>${isEs ? 'Ingresa el código de acceso para ver el sitio.' : 'Enter the preview passcode to view the site.'}</p>
      <input type="password" inputmode="numeric" autocomplete="off" class="form-input" placeholder="${isEs ? 'Código' : 'Passcode'}" required />
      <p class="preview-gate-error mono" style="display: none;">${isEs ? 'Código incorrecto.' : 'Incorrect passcode.'}</p>
      <button type="submit" class="btn-cta-nav" style="width: 100%; justify-content: center; padding: 0.75rem 1rem;">
        ${isEs ? 'Entrar →' : 'Enter →'}
      </button>
    </form>
  `;

  document.body.style.overflow = 'hidden';
  document.body.appendChild(overlay);

  const form = overlay.querySelector('form');
  const input = overlay.querySelector('input');
  const errEl = overlay.querySelector('.preview-gate-error');
  input.focus();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (input.value.trim() === code) {
      try {
        sessionStorage.setItem('woe_preview_unlocked', '1');
      } catch (_) {}
      overlay.remove();
      document.body.style.overflow = '';
    } else {
      errEl.style.display = 'block';
      input.value = '';
      input.focus();
    }
  });
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
  initPreviewGate();
  initSiteWiring();
  initLanguageSwitcher();
  syncRouteFromHash();
});
