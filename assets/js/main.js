// ===== UTILITIES =====
const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => Array.from(root.querySelectorAll(q));
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===== YEAR =====
const yearEl = $('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ===== ACTIVE NAVIGATION LINK =====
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

// ===== THEME TOGGLE & PERSISTENCE =====
const themeToggle = $('#themeToggle');

function applyTheme() {
  const saved = localStorage.getItem('theme');
  const isLightMode = saved === 'light';
  document.documentElement.classList.toggle('light', isLightMode);
  document.body.classList.toggle('light', isLightMode);
}

if (!localStorage.getItem('theme')) {
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  localStorage.setItem('theme', prefersLight ? 'light' : 'dark');
}

applyTheme();

function toggleTheme(announce = false) {
  const next = localStorage.getItem('theme') === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', next);
  applyTheme();
  if (announce) {
    showToast(`Switched to ${next === 'light' ? 'Light' : 'Dark'} theme`);
  }
}

function isLight() {
  return document.body.classList.contains('light');
}

themeToggle?.addEventListener('click', () => toggleTheme(false));

// ===== MOBILE NAVIGATION DRAWER =====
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

// ===== SUBTLE SCROLL REVEAL =====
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
  }, { threshold: 0.04, rootMargin: '0px 0px -24px 0px' });
  revealEls.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 1.1) {
      el.classList.add('is-visible');
    } else {
      io.observe(el);
    }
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
    const showTag = tag === 'all' || tags.includes(tag);
    const showQuery = !query || text.includes(query);
    const show = showTag && showQuery;
    p.style.display = show ? '' : 'none';
    if (show) visibleCount++;
  });

  if (projectCountEl) {
    projectCountEl.textContent = `Showing ${visibleCount} of ${projects.length} projects`;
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

// ===== COMMAND PALETTE (Ctrl+K / Cmd+K) =====
const CMD_ITEMS = [
  { group: 'Pages', label: 'Home', hint: 'H', action: () => navigate('/') },
  { group: 'Pages', label: 'Projects & Production Systems', hint: 'P', action: () => navigate('projects') },
  { group: 'Pages', label: 'About', hint: 'A', action: () => navigate('about') },
  { group: 'Pages', label: 'Resume', hint: 'R', action: () => navigate('resume') },
  { group: 'Pages', label: 'Contact', hint: 'C', action: () => navigate('contact') },
  { group: 'Projects', label: 'FitMom Belly - Postpartum Coaching', hint: 'Live', action: () => window.open('https://fitmombelly.com', '_blank', 'noopener,noreferrer') },
  { group: 'Projects', label: 'Memora - Personal Memory Vault', hint: 'Live', action: () => window.open('https://memora.omtiwari.dev', '_blank', 'noopener,noreferrer') },
  { group: 'Projects', label: 'Live Cricket WinPulse', hint: 'Live', action: () => window.open('https://live-cricket-winpulse.onrender.com', '_blank', 'noopener,noreferrer') },
  { group: 'Projects', label: 'K8s Manufacturing Deployment', hint: 'DevOps', action: () => navigate('projects#deploy-manufacturing-k8s') },
  { group: 'Projects', label: 'Multi-Agent Manufacturing System', hint: 'AI Agents', action: () => navigate('projects#multi-agent-system') },
  { group: 'Actions', label: 'Toggle Dark / Light Theme', hint: 'T', action: () => toggleTheme(true) },
  { group: 'Actions', label: 'Download Resume PDF', hint: 'PDF', action: () => window.open('https://drive.google.com/file/d/1TSF3Wf_30CzVi_2ymFzF89lOqwu2uoW4/view?usp=sharing', '_blank', 'noopener,noreferrer') },
  { group: 'Links', label: 'GitHub', hint: 'omtiwari17', action: () => window.open('https://github.com/omtiwari17', '_blank', 'noopener,noreferrer') },
  { group: 'Links', label: 'LinkedIn', hint: 'tiwariom', action: () => window.open('https://www.linkedin.com/in/tiwariom/', '_blank', 'noopener,noreferrer') },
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
    <div class="cmd-dialog" role="dialog" aria-modal="true" aria-label="Command Palette">
      <div class="cmd-input-row">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input class="cmd-input" id="cmdInput" type="text" placeholder="Jump to a page, project, or action..." autocomplete="off" aria-label="Search commands" />
        <kbd>Esc</kbd>
      </div>
      <div class="cmd-list" id="cmdList" role="listbox"></div>
      <div class="cmd-foot">
        <span>Navigate with <kbd>&uarr;</kbd> <kbd>&darr;</kbd> and <kbd>Enter</kbd></span>
        <span>Press <kbd>T</kbd> for theme</span>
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
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cmdFiltered.length) {
        cmdIndex = (cmdIndex + 1) % cmdFiltered.length;
        updateCommandSelection();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdFiltered.length) {
        cmdIndex = (cmdIndex - 1 + cmdFiltered.length) % cmdFiltered.length;
        updateCommandSelection();
      }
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
    empty.textContent = 'No matching commands';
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
  if (cmdOverlay && !cmdOverlay.hidden) {
    cmdOverlay.hidden = true;
  }
}

document.addEventListener('click', (e) => {
  if (e.target.closest('#cmdTrigger, #shortcutHelpBtn, .footer-shortcut')) {
    openCommandPalette();
  }
});

// ===== GLOBAL KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', (e) => {
  const isCmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
  if (isCmdK) {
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
    const activeEl = document.activeElement;
    if (activeEl && activeEl.id === 'projectSearch') {
      activeEl.value = '';
      filterProjects();
      activeEl.blur();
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

// ===== EMAIL VALIDATION (Anti-Bogus & Disposable Block, Supports All Custom Domains) =====
function validateContactEmail(email) {
  const trimmed = (email || '').trim().toLowerCase();
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  if (!emailRegex.test(trimmed)) {
    return { valid: false, message: 'Please enter a valid email address with a domain (e.g. you@company.com).' };
  }

  const parts = trimmed.split('@');
  const localPart = parts[0];
  const domain = parts[1];
  const domainParts = domain.split('.');
  const tld = domainParts[domainParts.length - 1];
  if (tld.length < 2) {
    return { valid: false, message: 'Please enter a valid domain extension (e.g. .com, .io, .dev).' };
  }

  const obviousFakes = [
    'test@test.com', 'asdf@asdf.com', 'fake@fake.com', 'a@a.com', '123@123.com',
    'admin@admin.com', 'no@no.com', 'none@none.com', 'xyz@xyz.com', 'user@user.com'
  ];
  if (obviousFakes.includes(trimmed) || localPart === domainParts[0]) {
    return { valid: false, message: 'Please provide a genuine email address so I can reply back to you.' };
  }

  const disposableDomains = [
    'mailinator.com', 'tempmail.com', '10minutemail.com', 'guerrillamail.com',
    'sharklasers.com', 'throwawaymail.com', 'yopmail.com', 'trashmail.com',
    'getairmail.com', 'dispostable.com', 'temp-mail.org', 'mohmal.com',
    'burnermail.io', 'fakemailgenerator.com', 'generator.email', 'crazymailing.com'
  ];
  if (disposableDomains.includes(domain)) {
    return { valid: false, message: 'Temporary disposable emails are not accepted. Please use a work or personal email.' };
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
          formStatus.style.color = 'var(--emerald)';
          formStatus.textContent = 'Message sent. I will reply soon.';
        }
        contactForm.reset();
        showToast('Message sent successfully.');
      } else {
        throw new Error('Form submission failed');
      }
    } catch (err) {
      if (formStatus) {
        formStatus.style.color = 'var(--danger)';
        formStatus.textContent = 'Error sending message. Please try again.';
      }
      showToast('Failed to send message.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });
}

// ===== TOAST NOTIFICATION =====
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
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

// ===== SCROLL PROGRESS & BACK TO TOP =====
const scrollProgress = $('#scrollProgress');
const backToTop = $('#backToTop');

window.addEventListener('scroll', () => {
  const total = document.documentElement.scrollHeight - window.innerHeight;
  const current = window.scrollY;
  const pct = total > 0 ? (current / total) * 100 : 0;
  if (scrollProgress) scrollProgress.style.width = `${pct}%`;

  if (backToTop) {
    backToTop.classList.toggle('visible', current > 360);
  }
}, { passive: true });

backToTop?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
});

// ===== HERO SYSTEM CONSOLE TABS =====
const consoleTabs = $$('.console-tab');
const consolePanels = $$('.console-panel');

consoleTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const targetId = tab.getAttribute('aria-controls');
    consoleTabs.forEach(t => {
      const active = t === tab;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });
    consolePanels.forEach(panel => {
      panel.hidden = panel.id !== targetId;
    });
  });
});

// ===== CURSOR-REACTIVE SPOTLIGHT (Fine Pointers Only, rAF-Throttled) =====
const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (isFinePointer && !prefersReducedMotion) {
  let activeCard = null;
  let pointerX = 0;
  let pointerY = 0;
  let rafId = null;

  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest('.spotlight-card');
    if (!card) return;
    activeCard = card;
    pointerX = e.clientX;
    pointerY = e.clientY;
    if (!rafId) {
      rafId = requestAnimationFrame(() => {
        if (activeCard) {
          const rect = activeCard.getBoundingClientRect();
          activeCard.style.setProperty('--mx', `${pointerX - rect.left}px`);
          activeCard.style.setProperty('--my', `${pointerY - rect.top}px`);
        }
        rafId = null;
      });
    }
  }, { passive: true });
}

// ===== SUBTLE PROOF COUNT-UP =====
const countEls = $$('[data-count]');
if (countEls.length && !prefersReducedMotion && 'IntersectionObserver' in window) {
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      if (Number.isNaN(target)) return;
      const duration = 680;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      countObserver.unobserve(el);
    });
  }, { threshold: 0.4 });
  countEls.forEach(el => countObserver.observe(el));
}
