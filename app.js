/* ==========================================================================
   whereonearth.fashion — Application Logic (3-Page Routing & Service Wiring)
   ========================================================================== */

const CFG = window.SITE_CONFIG || {};
const PAGE_LOAD_TS = Date.now();

// 1. Initialize External Links & Embeds from config.js
function initSiteWiring() {
  const app1Iframe = document.getElementById('gee-app-iframe');
  const app1Link = document.getElementById('link-app1-external');
  if (CFG.APP1_SPLIT_COMPARE_URL) {
    if (app1Iframe) app1Iframe.src = CFG.APP1_SPLIT_COMPARE_URL;
    if (app1Link) app1Link.href = CFG.APP1_SPLIT_COMPARE_URL;
  }

  const githubLink = document.getElementById('link-github-repo');
  if (githubLink && CFG.GITHUB_REPO_URL) {
    githubLink.href = CFG.GITHUB_REPO_URL;
  }

  // Page 2: KoboToolbox & GEE App 2
  const koboIframe = document.getElementById('kobo-live-iframe');
  if (koboIframe && CFG.KOBO_FORM_URL) {
    koboIframe.src = CFG.KOBO_FORM_URL;
  }

  const app2Iframe = document.getElementById('app2-live-iframe');
  const app2Pending = document.getElementById('app2-pending-notice');
  if (app2Iframe || app2Pending) {
    if (CFG.APP2_SUBMIT_DUMP_URL) {
      if (app2Iframe) {
        app2Iframe.src = CFG.APP2_SUBMIT_DUMP_URL;
        app2Iframe.style.display = 'block';
      }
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

// 4. Section 02.B: Year-to-Year Comparison Toggle (Live GEE App 1 vs. 0.6m Slider)
function setMapMode(mode) {
  const simBox = document.getElementById('split-map-simulated');
  const iframeBox = document.getElementById('split-map-iframe');
  const btnSim = document.getElementById('btn-mode-sim');
  const btnIframe = document.getElementById('btn-mode-iframe');

  if (mode === 'simulated') {
    iframeBox.style.display = 'none';
    simBox.style.display = 'block';
    btnIframe.classList.remove('active');
    btnSim.classList.add('active');
  } else {
    simBox.style.display = 'none';
    iframeBox.style.display = 'block';
    btnSim.classList.remove('active');
    btnIframe.classList.add('active');
  }
}

// 5. Interactive 0.6m 2019 vs 2025 Split-Panel Curtain
const splitFrame = document.getElementById('split-map-simulated');
const splitDivider = document.getElementById('split-divider');
const layerBefore = document.getElementById('layer-before');
let isDraggingSplit = false;

function updateSplitPosition(clientX) {
  if (!splitFrame || !splitDivider || !layerBefore) return;
  const rect = splitFrame.getBoundingClientRect();
  let offsetX = clientX - rect.left;
  offsetX = Math.max(24, Math.min(rect.width - 24, offsetX));
  const percent = (offsetX / rect.width) * 100;

  splitDivider.style.left = `${percent}%`;
  layerBefore.style.clipPath = `inset(0 ${100 - percent}% 0 0)`;
}

if (splitDivider && splitFrame) {
  splitDivider.addEventListener('mousedown', () => {
    isDraggingSplit = true;
  });
  window.addEventListener('mouseup', () => {
    isDraggingSplit = false;
  });
  window.addEventListener('mousemove', (e) => {
    if (!isDraggingSplit) return;
    updateSplitPosition(e.clientX);
  });

  splitFrame.addEventListener('click', (e) => {
    if (e.target.closest('.gee-scene-selector')) return;
    updateSplitPosition(e.clientX);
  });

  splitDivider.addEventListener('touchstart', () => {
    isDraggingSplit = true;
  });
  window.addEventListener('touchend', () => {
    isDraggingSplit = false;
  });
  window.addEventListener('touchmove', (e) => {
    if (!isDraggingSplit || !e.touches[0]) return;
    updateSplitPosition(e.touches[0].clientX);
  });
}

// 5b. About Section: Before/After Filtering 1:1 Comparison Slider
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

const HOTSPOT_SCENES = {
  view1: {
    before: 'assets/Atacama_0.6_view1_2019.jpg',
    after: 'assets/Atacama_0.6_view1_2025.jpg',
  },
  view2: {
    before: 'assets/Atacama_0.6_view2_2019.jpg',
    after: 'assets/Atacama_0.6_view2_2025.jpg',
  },
  view3: {
    before: 'assets/Atacama_0.6_view3_2019.jpg',
    after: 'assets/Atacama_0.6_view3_2025.jpg',
  },
  overview: {
    before: 'assets/overview2019_gray_contrast.jpeg',
    after: 'assets/overview2025_gray_contrast.jpeg',
  },
};

function setHotspotView(sceneKey, btnEl) {
  const scene = HOTSPOT_SCENES[sceneKey];
  if (!scene) return;
  document.getElementById('img-before').src = scene.before;
  document.getElementById('img-after').src = scene.after;

  const parent = btnEl.parentElement;
  parent.querySelectorAll('.scene-btn').forEach((b) => b.classList.remove('active'));
  btnEl.classList.add('active');
}

// 6. Page 2: Report Mode Toggle (GEE App 2 vs. Direct KoboToolbox Form)
function setReportMode(mode) {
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
    if (titleEl) titleEl.textContent = '2026 Potential Dumps Map (GEE App 2)';
    if (extLink) {
      extLink.href = CFG.APP2_SUBMIT_DUMP_URL || CFG.KOBO_FORM_URL || '#';
      extLink.style.display = CFG.APP2_SUBMIT_DUMP_URL ? 'inline-flex' : 'none';
    }
  } else {
    app2Panel.style.display = 'none';
    koboPanel.style.display = 'block';
    btnApp2.classList.remove('active');
    btnKobo.classList.add('active');
    if (titleEl) titleEl.textContent = 'KoboToolbox Geopoint & Photo Form';
    if (extLink) {
      extLink.href = CFG.KOBO_FORM_URL || '#';
      extLink.style.display = 'inline-flex';
    }
  }
}

// 7. Page 3: Contact Form Handler with Anti-Spam Checks
async function handleContactSubmit(event) {
  event.preventDefault();
  const statusEl = document.getElementById('contact-status');
  const honeypot = document.getElementById('contact-website')?.value || '';
  const name = document.getElementById('contact-name').value.trim();
  const email = document.getElementById('contact-email').value.trim();
  const message = document.getElementById('contact-message').value.trim();

  // Bot trap 1: hidden honeypot field filled
  if (honeypot) {
    return;
  }

  // Bot trap 2: instant automated submission (< 2s after page load)
  if (Date.now() - PAGE_LOAD_TS < 2000) {
    statusEl.style.display = 'block';
    statusEl.style.color = '#f87171';
    statusEl.textContent = 'Please wait a moment before submitting.';
    return;
  }

  statusEl.style.display = 'block';

  if (CFG.CONTACT_FORM_ENDPOINT) {
    statusEl.style.color = 'var(--text-secondary)';
    statusEl.textContent = 'Sending message...';
    const payload = { name, email, message, _gotcha: honeypot };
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
      if (!res.ok) throw new Error('Request failed');
      statusEl.style.color = 'var(--accent-secondary)';
      statusEl.textContent = '✓ Message sent! Thank you for reaching out.';
      event.target.reset();
    } catch (err) {
      statusEl.style.color = '#f87171';
      statusEl.textContent = 'Could not send via form endpoint. Please open an issue on GitHub.';
    }
    return;
  }

  if (CFG.CONTACT_EMAIL) {
    const subject = encodeURIComponent(`[whereonearth.fashion] Inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:${CFG.CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    statusEl.style.color = 'var(--accent-secondary)';
    statusEl.textContent = `Opening email draft to ${CFG.CONTACT_EMAIL}...`;
    return;
  }

  statusEl.style.color = 'var(--accent-cta)';
  statusEl.innerHTML = `Contact endpoint not configured yet. Please reach out via <a href="${CFG.GITHUB_REPO_URL}/issues" target="_blank" rel="noopener noreferrer">GitHub Issues ↗</a>.`;
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
  initSiteWiring();
  syncRouteFromHash();
});
