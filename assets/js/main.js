// ===== UTILITIES =====
const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => Array.from(root.querySelectorAll(q));
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===== YEAR =====
const yearEl = $('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ===== ACTIVE NAV =====
const rawPath = window.location.pathname.replace(/\/index(\.html)?$/, '').replace(/\/$/, '');
const currentSlug = rawPath.split('/').pop() || '';

function isCurrent(slug) {
  return currentSlug === slug || (slug === '' && (currentSlug === '' || currentSlug === 'index'));
}

$$('.nav a').forEach(link => {
  const rawHref = (link.getAttribute('href') || '').replace(/^\//, '').replace(/\.html$/, '');
  if ((isCurrent('') && (rawHref === '' || rawHref === 'index')) || (rawHref && rawHref === currentSlug)) {
    link.classList.add('active');
    link.setAttribute('aria-current', 'page');
  }
});

// ===== THEME TOGGLE & PERSISTENCE (Warm Carbon Dark Default) =====
const themeToggle = $('#themeToggle');

function applyTheme() {
  const saved = localStorage.getItem('theme');
  const isLightMode = saved === 'light';
  document.documentElement.classList.toggle('light', isLightMode);
  document.body.classList.toggle('light', isLightMode);
}

if (!localStorage.getItem('theme')) {
  localStorage.setItem('theme', 'dark');
}

applyTheme();

function toggleTheme(announce = false) {
  const next = localStorage.getItem('theme') === 'light' ? 'dark' : 'light';
  localStorage.setItem('theme', next);
  applyTheme();
  if (announce) {
    showToast(`${next === 'light' ? 'Paper Light' : 'Carbon Dark'} mode`);
  }
}

themeToggle?.addEventListener('click', () => toggleTheme(false));

// ===== MOBILE MENU =====
const menuToggle = $('#menuToggle');
const nav = $('#nav');

function closeMobileNav() {
  if (nav?.classList.contains('open')) {
    nav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }
}

menuToggle?.addEventListener('click', (e) => {
  e.stopPropagation();
  const open = nav?.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(Boolean(open)));
});

$$('.nav a').forEach(a => a.addEventListener('click', closeMobileNav));

document.addEventListener('click', (e) => {
  if (nav?.classList.contains('open') && !e.target.closest('#nav, #menuToggle')) {
    closeMobileNav();
  }
});

// ===== SCROLL REVEAL (Immediate for above-fold / tall viewports) =====
const revealEls = $$('.reveal');
if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  revealEls.forEach(el => el.classList.add('is-visible'));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.04, rootMargin: '0px 0px -20px 0px' });

  revealEls.forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight * 1.1) {
      el.classList.add('is-visible');
    } else {
      io.observe(el);
    }
  });
}

// ===== INTERACTIVE HOVER IMAGE PREVIEW (Selected Work Index) =====
const workIndexRows = $$('.work-index-row');
const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (workIndexRows.length && isFinePointer && !prefersReducedMotion) {
  const preview = document.createElement('div');
  preview.className = 'hover-preview';
  preview.setAttribute('aria-hidden', 'true');
  document.body.appendChild(preview);

  let targetX = 0;
  let targetY = 0;
  let curX = 0;
  let curY = 0;
  let visible = false;
  let rafId = null;

  function renderPreviewContent(row) {
    const src = row.dataset.previewImg;
    const label = row.dataset.previewLabel || '';
    const meta = row.dataset.previewMeta || '';
    const posterTitle = row.dataset.previewPoster;

    preview.innerHTML = '';
    if (src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      preview.appendChild(img);
    } else {
      const poster = document.createElement('div');
      poster.className = 'hover-preview-poster';
      const top = document.createElement('span');
      top.textContent = meta || 'Production';
      const strong = document.createElement('strong');
      strong.textContent = posterTitle || label;
      const bot = document.createElement('span');
      bot.textContent = 'LIVE IN PRODUCTION';
      poster.append(top, strong, bot);
      preview.appendChild(poster);
    }

    const cap = document.createElement('div');
    cap.className = 'hover-preview-cap';
    const capLeft = document.createElement('span');
    capLeft.textContent = label;
    const capRight = document.createElement('span');
    capRight.textContent = meta;
    cap.append(capLeft, capRight);
    preview.appendChild(cap);
  }

  function tick() {
    curX += (targetX - curX) * 0.22;
    curY += (targetY - curY) * 0.22;
    preview.style.transform = `translate3d(${Math.round(curX)}px, ${Math.round(curY)}px, 0) scale(${visible ? 1 : 0.94})`;
    if (visible || Math.abs(targetX - curX) > 0.5 || Math.abs(targetY - curY) > 0.5) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function positionFromEvent(e) {
    const pw = 340;
    const ph = 246;
    const pad = 22;
    let x = e.clientX + pad;
    let y = e.clientY - ph / 2;
    if (x + pw > window.innerWidth - 16) x = e.clientX - pw - pad;
    if (y < 76) y = 76;
    if (y + ph > window.innerHeight - 16) y = window.innerHeight - ph - 16;
    targetX = x;
    targetY = y;
    if (!visible) {
      curX = x;
      curY = y;
    }
  }

  workIndexRows.forEach(row => {
    row.addEventListener('pointerenter', (e) => {
      renderPreviewContent(row);
      positionFromEvent(e);
      visible = true;
      preview.classList.add('active');
      if (!rafId) rafId = requestAnimationFrame(tick);
    });
    row.addEventListener('pointermove', (e) => {
      positionFromEvent(e);
      if (!rafId) rafId = requestAnimationFrame(tick);
    }, { passive: true });
    row.addEventListener('pointerleave', () => {
      visible = false;
      preview.classList.remove('active');
    });
  });
}

// ===== PROJECT SEARCH & FILTER =====
const searchInput = $('#projectSearch');
const projectCountEl = $('#projectCount');
const projectEmptyEl = $('#projectEmptyState');
const resetProjectFiltersBtn = $('#resetProjectFilters');
const filterButtons = $$('[data-filter]');
const projects = $$('.project');

function filterProjects() {
  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const activeBtn = $('.filters .filter-btn.active');
  const tag = activeBtn ? activeBtn.dataset.filter : 'all';

  let visibleCount = 0;
  projects.forEach(p => {
    const tags = (p.dataset.tags || '').toLowerCase();
    const text = p.textContent.toLowerCase();
    const show = (tag === 'all' || tags.includes(tag)) && (!query || text.includes(query));
    p.style.display = show ? '' : 'none';
    if (show) visibleCount++;
  });

  if (projectCountEl) {
    projectCountEl.textContent = `Showing ${visibleCount} of ${projects.length}`;
  }
  if (projectEmptyEl) {
    projectEmptyEl.hidden = visibleCount > 0;
  }
}

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    filterProjects();
  });
});

resetProjectFiltersBtn?.addEventListener('click', () => {
  if (searchInput) searchInput.value = '';
  const allBtn = $('[data-filter="all"]');
  if (allBtn) allBtn.click();
  else filterProjects();
  searchInput?.focus();
});

searchInput?.addEventListener('input', filterProjects);

// ===== COMMAND PALETTE (Ctrl+K / Cmd+K / ?) =====
const CMD_ITEMS = [
  { group: 'Pages', label: 'Home', hint: 'H', action: () => navigate('/') },
  { group: 'Pages', label: 'Projects & Production Systems', hint: 'P', action: () => navigate('projects') },
  { group: 'Pages', label: 'About', hint: 'A', action: () => navigate('about') },
  { group: 'Pages', label: 'Resume', hint: 'R', action: () => navigate('resume') },
  { group: 'Pages', label: 'Contact', hint: 'C', action: () => navigate('contact') },
  { group: 'Live Work', label: 'Memora - Personal Memory Vault', hint: 'Live', action: () => window.open('https://memora.omtiwari.dev', '_blank', 'noopener,noreferrer') },
  { group: 'Live Work', label: 'FitMom Belly - Postpartum Coaching', hint: 'Live', action: () => window.open('https://fitmombelly.com', '_blank', 'noopener,noreferrer') },
  { group: 'Live Work', label: 'Live Cricket WinPulse', hint: 'Demo', action: () => window.open('https://live-cricket-winpulse.onrender.com', '_blank', 'noopener,noreferrer') },
  { group: 'Actions', label: 'Toggle Carbon Dark / Paper Light', hint: 'T', action: () => toggleTheme(true) },
  { group: 'Actions', label: 'Download Resume PDF', hint: 'PDF', action: () => window.open('https://drive.google.com/file/d/1TSF3Wf_30CzVi_2ymFzF89lOqwu2uoW4/view?usp=sharing', '_blank', 'noopener,noreferrer') },
  { group: 'Social', label: 'GitHub', hint: 'omtiwari17', action: () => window.open('https://github.com/omtiwari17', '_blank', 'noopener,noreferrer') },
  { group: 'Social', label: 'LinkedIn', hint: 'tiwariom', action: () => window.open('https://www.linkedin.com/in/tiwariom/', '_blank', 'noopener,noreferrer') },
];

function navigate(href) {
  window.location.href = href;
}

let cmdOverlay = null;
let cmdInput = null;
let cmdList = null;
let cmdFiltered = [];
let cmdIndex = 0;

function ensureCommandPalette() {
  if (cmdOverlay) return;
  cmdOverlay = document.createElement('div');
  cmdOverlay.className = 'cmd-overlay';
  cmdOverlay.id = 'cmdOverlay';
  cmdOverlay.hidden = true;
  cmdOverlay.innerHTML = `
    <div class="cmd-dialog" role="dialog" aria-modal="true" aria-label="Quick Navigation">
      <div class="cmd-input-row">
        <span class="mono" style="color:var(--accent);font-weight:700;">&gt;</span>
        <input class="cmd-input" id="cmdInput" type="text" placeholder="Type a page, project, or action..." autocomplete="off" aria-label="Search commands" />
        <kbd>Esc</kbd>
      </div>
      <div class="cmd-list" id="cmdList" role="listbox"></div>
      <div class="cmd-foot">
        <span>Arrows + Enter</span>
        <span>Press T for theme</span>
      </div>
    </div>
  `;
  document.body.appendChild(cmdOverlay);
  cmdInput = $('#cmdInput', cmdOverlay);
  cmdList = $('#cmdList', cmdOverlay);

  cmdOverlay.addEventListener('click', (e) => {
    if (e.target === cmdOverlay) closeCommandPalette();
  });

  cmdInput.addEventListener('input', () => {
    cmdIndex = 0;
    renderCommandItems(cmdInput.value);
  });

  cmdInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && cmdFiltered.length) {
      e.preventDefault();
      cmdIndex = (cmdIndex + 1) % cmdFiltered.length;
      updateCommandSelection();
    } else if (e.key === 'ArrowUp' && cmdFiltered.length) {
      e.preventDefault();
      cmdIndex = (cmdIndex - 1 + cmdFiltered.length) % cmdFiltered.length;
      updateCommandSelection();
    } else if (e.key === 'Enter' && cmdFiltered[cmdIndex]) {
      e.preventDefault();
      const item = cmdFiltered[cmdIndex];
      closeCommandPalette();
      item.action();
    }
  });
}

function renderCommandItems(query = '') {
  const q = query.trim().toLowerCase();
  cmdFiltered = CMD_ITEMS.filter(item =>
    !q || item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q)
  );
  cmdList.innerHTML = '';

  if (!cmdFiltered.length) {
    const empty = document.createElement('div');
    empty.className = 'cmd-group-label';
    empty.style.padding = '20px 12px';
    empty.style.textAlign = 'center';
    empty.textContent = 'No matches';
    cmdList.appendChild(empty);
    return;
  }

  let lastGroup = '';
  cmdFiltered.forEach((item, idx) => {
    if (item.group !== lastGroup) {
      lastGroup = item.group;
      const label = document.createElement('div');
      label.className = 'cmd-group-label';
      label.textContent = item.group;
      cmdList.appendChild(label);
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cmd-item' + (idx === cmdIndex ? ' selected' : '');
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', String(idx === cmdIndex));

    const spanLabel = document.createElement('span');
    spanLabel.textContent = item.label;
    const spanHint = document.createElement('span');
    spanHint.className = 'cmd-item-sub';
    spanHint.textContent = item.hint;
    btn.append(spanLabel, spanHint);

    btn.addEventListener('mouseenter', () => {
      cmdIndex = idx;
      updateCommandSelection();
    });
    btn.addEventListener('click', () => {
      closeCommandPalette();
      item.action();
    });
    cmdList.appendChild(btn);
  });
}

function updateCommandSelection() {
  $$('.cmd-item', cmdList).forEach((el, idx) => {
    const active = idx === cmdIndex;
    el.classList.toggle('selected', active);
    el.setAttribute('aria-selected', String(active));
    if (active) el.scrollIntoView({ block: 'nearest' });
  });
}

function openCommandPalette() {
  ensureCommandPalette();
  closeMobileNav();
  cmdOverlay.hidden = false;
  cmdInput.value = '';
  cmdIndex = 0;
  renderCommandItems('');
  requestAnimationFrame(() => cmdInput.focus());
}

function closeCommandPalette() {
  if (cmdOverlay && !cmdOverlay.hidden) cmdOverlay.hidden = true;
}

document.addEventListener('click', (e) => {
  if (e.target.closest('#shortcutHelpBtn, .footer-shortcut')) {
    openCommandPalette();
  }
});

// ===== GLOBAL KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (cmdOverlay && !cmdOverlay.hidden) closeCommandPalette();
    else openCommandPalette();
    return;
  }

  if (e.key === 'Escape') {
    if (cmdOverlay && !cmdOverlay.hidden) {
      closeCommandPalette();
      return;
    }
    if (document.activeElement?.id === 'projectSearch') {
      document.activeElement.value = '';
      filterProjects();
      document.activeElement.blur();
      return;
    }
    closeMobileNav();
    return;
  }

  const activeEl = document.activeElement;
  const isInput = activeEl && ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeEl.tagName);
  if (isInput || e.ctrlKey || e.metaKey || e.altKey) return;

  const key = e.key ? e.key.toLowerCase() : '';
  if (e.key === '?') {
    e.preventDefault();
    openCommandPalette();
    return;
  }
  if (e.key === '/' && searchInput) {
    e.preventDefault();
    searchInput.focus();
    searchInput.select();
    return;
  }
  if (key === 't') {
    toggleTheme(true);
    return;
  }
  if (key === 'h' && !isCurrent('')) navigate('/');
  else if (key === 'a' && !isCurrent('about')) navigate('about');
  else if (key === 'p' && !isCurrent('projects')) navigate('projects');
  else if (key === 'r' && !isCurrent('resume')) navigate('resume');
  else if (key === 'c' && !isCurrent('contact')) navigate('contact');
});

// ===== EMAIL VALIDATION =====
function validateContactEmail(email) {
  const trimmed = (email || '').trim().toLowerCase();
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  if (!emailRegex.test(trimmed)) {
    return { valid: false, message: 'Please enter a valid email address (e.g. you@company.com).' };
  }
  const parts = trimmed.split('@');
  const localPart = parts[0];
  const domain = parts[1];
  const domainParts = domain.split('.');
  if (domainParts[domainParts.length - 1].length < 2) {
    return { valid: false, message: 'Please enter a valid domain extension.' };
  }
  const obviousFakes = [
    'test@test.com', 'asdf@asdf.com', 'fake@fake.com', 'a@a.com', '123@123.com',
    'admin@admin.com', 'no@no.com', 'none@none.com', 'xyz@xyz.com', 'user@user.com'
  ];
  if (obviousFakes.includes(trimmed) || localPart === domainParts[0]) {
    return { valid: false, message: 'Please provide a genuine email address so I can reply back.' };
  }
  const disposableDomains = [
    'mailinator.com', 'tempmail.com', '10minutemail.com', 'guerrillamail.com',
    'sharklasers.com', 'throwawaymail.com', 'yopmail.com', 'trashmail.com',
    'getairmail.com', 'dispostable.com', 'temp-mail.org', 'mohmal.com',
    'burnermail.io', 'fakemailgenerator.com', 'generator.email', 'crazymailing.com'
  ];
  if (disposableDomains.includes(domain)) {
    return { valid: false, message: 'Disposable emails are not accepted. Please use a work or personal email.' };
  }
  return { valid: true };
}

// ===== CLOUDFLARE WORKER AJAX SUBMISSION =====
// (Formspree logic is kept commented below if ever needed to revert)
const contactForm = $('#contactForm');
const formStatus = $('#formStatus');

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;

    const emailInput = contactForm.querySelector('#email');
    if (emailInput) {
      const emailCheck = validateContactEmail(emailInput.value);
      if (!emailCheck.valid) {
        if (formStatus) {
          formStatus.style.color = 'var(--danger)';
          formStatus.textContent = emailCheck.message;
        }
        emailInput.focus();
        showToast(emailCheck.message);
        return;
      }
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';

    try {
      // --- Cloudflare Worker API Submission (Active) ---
      const formData = new FormData(contactForm);
      const payload = Object.fromEntries(formData.entries());
      const response = await fetch(contactForm.action, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      /* --- FORMSPREE FALLBACK (Uncomment to revert) ---
      const data = new FormData(contactForm);
      const response = await fetch('https://formspree.io/f/mkgwrrar', {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' }
      });
      -------------------------------------------------- */

      if (response.ok) {
        if (formStatus) {
          formStatus.style.color = 'var(--live)';
          formStatus.textContent = 'Message sent. I will reply soon.';
        }
        contactForm.reset();
        showToast('Message sent');
      } else {
        throw new Error('Form submission failed');
      }
    } catch (err) {
      if (formStatus) {
        formStatus.style.color = 'var(--danger)';
        formStatus.textContent = 'Error sending message. Please try again.';
      }
      showToast('Failed to send');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });
}

// ===== TOAST =====
let toastTimer = null;
function showToast(msg) {
  let toast = $('#toastNotification');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toastNotification';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

// ===== SCROLL PROGRESS & BACK TO TOP =====
const scrollProgress = $('#scrollProgress');
const backToTop = $('#backToTop');

window.addEventListener('scroll', () => {
  const total = document.documentElement.scrollHeight - window.innerHeight;
  const current = window.scrollY;
  if (scrollProgress) {
    scrollProgress.style.width = `${total > 0 ? (current / total) * 100 : 0}%`;
  }
  if (backToTop) {
    backToTop.classList.toggle('visible', current > 360);
  }
}, { passive: true });

backToTop?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
});
