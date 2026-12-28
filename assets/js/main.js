/* ==========================================================================
   Om Tiwari - Portfolio UI Script
   Pure vanilla ES6 · Zero dependencies · Works gracefully without JS
   ========================================================================== */

(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = $('#year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     Active Navigation State (preserves server aria-current on file:/// URLs)
     ------------------------------------------------------------------------ */
  const rawPath = window.location.pathname
    .replace(/\/index(\.html)?$/, '')
    .replace(/\/$/, '');
  const slug = (rawPath.split('/').pop() || '').replace(/\.html$/, '');
  const isFileProtocol = window.location.protocol === 'file:';

  if (!isFileProtocol) {
    $$('.nav-list > li:not(.mobile-nav-footer) a').forEach((link) => {
      const href = (link.getAttribute('href') || '')
        .replace(/^\//, '')
        .replace(/\.html$/, '');
      const isHome = (slug === '' || slug === 'index') && (href === '' || href === 'index');
      const isMatch = href && href === slug;
      if (isHome || isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  /* ------------------------------------------------------------------------
     Accessible Mobile Menu Toggle (< 768px)
     Full-screen editorial overlay, animated icon, Menu/Close label, footer CTA
     ------------------------------------------------------------------------ */
  const menuBtn = $('#menuToggle');
  const menuLabel = menuBtn ? $('span', menuBtn) : null;
  const navList = $('#navList');

  if (navList && !$('.mobile-nav-footer', navList)) {
    const footerItem = document.createElement('li');
    footerItem.className = 'mobile-nav-footer';
    footerItem.innerHTML =
      '<span class="mobile-nav-status"><span class="live-dot" aria-hidden="true"></span>Open to roles &amp; collaborations</span>' +
      '<a class="btn btn-primary mobile-nav-cta" href="https://drive.google.com/file/d/1TSF3Wf_30CzVi_2ymFzF89lOqwu2uoW4/view?usp=sharing" target="_blank" rel="noopener noreferrer">Download resume</a>' +
      '<div class="mobile-nav-links">' +
        '<a href="https://github.com/omtiwari17" target="_blank" rel="noopener noreferrer">GitHub</a>' +
        '<a href="https://www.linkedin.com/in/tiwariom/" target="_blank" rel="noopener noreferrer">LinkedIn</a>' +
      '</div>';
    navList.appendChild(footerItem);
  }

  function setMenuOpen(open) {
    if (!menuBtn || !navList) return;
    navList.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    if (menuLabel) menuLabel.textContent = open ? 'Close' : 'Menu';
  }

  if (menuBtn && navList) {
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = !navList.classList.contains('is-open');
      setMenuOpen(next);
    });

    $$('a', navList).forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (e) => {
      if (navList.classList.contains('is-open') && !e.target.closest('#navList, #menuToggle')) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navList.classList.contains('is-open')) {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });

    const desktopMq = window.matchMedia('(min-width: 768px)');
    desktopMq.addEventListener('change', (e) => {
      if (e.matches) setMenuOpen(false);
    });
  }

  /* ------------------------------------------------------------------------
     Interactive Technology -> Project Map (Home Page)
     Real geometry measured from DOM rects, curved SVG connectors routed
     cleanly through the gaps between Row 1 boxes to reach Row 2 boxes.
     Counts Django 5 & Django REST as Django.
     ------------------------------------------------------------------------ */
  const mapStage = $('#mapStage');
  if (mapStage) {
    const svg = $('#mapSvg', mapStage);
    const techButtons = $$('.tech-btn', mapStage);
    const nodeLinks = $$('.map-node', mapStage);
    const statusEl = $('#mapStatus');
    const totalCountEl = $('#homeProjectCount');
    const SVG_NS = 'http://www.w3.org/2000/svg';

    // Parse tech stacks directly from the project DOM elements.
    // Maps related technologies truthfully:
    // - Django 5 & Django REST count as Django (and Python)
    // - PostgreSQL, MySQL, SQLite, SQL & DBMS count as SQL / DBMS
    const SQL_TOKENS = new Set(['postgresql', 'mysql', 'sqlite', 'sql', 'dbms']);

    function expandTechKeys(rawTokens) {
      const keys = new Set();
      rawTokens.forEach((raw) => {
        const t = raw.trim().toLowerCase();
        if (!t) return;
        keys.add(t);
        if (t.startsWith('django')) {
          keys.add('django');
          keys.add('python');
        }
        if (SQL_TOKENS.has(t)) {
          keys.add('sql');
        }
      });
      return keys;
    }

    function normalizeTech(token) {
      return token.trim().toLowerCase();
    }

    const nodeTechMap = new Map();
    nodeLinks.forEach((node) => {
      const raw = (node.dataset.tech || '').split(',');
      nodeTechMap.set(node, expandTechKeys(raw));
    });

    if (totalCountEl) {
      totalCountEl.textContent = `${nodeLinks.length} projects`;
    }

    let activeTech = 'django';
    let hasAnimatedInitial = false;
    let drawTimers = [];
    let resizeRaf = null;

    function clearTimers() {
      drawTimers.forEach((id) => clearTimeout(id));
      drawTimers = [];
    }

    function computePath(stageRect, btnRect, nodeRect, isRowTwo, row1Top, row1Bottom) {
      const tx = btnRect.left - stageRect.left + btnRect.width / 2;
      const ty = btnRect.bottom - stageRect.top;
      const px = nodeRect.left - stageRect.left + nodeRect.width / 2;
      const py = nodeRect.top - stageRect.top;

      if (!isRowTwo) {
        // Gentle cubic Bézier S-curve from bottom center of tech to top center of Row 1 box
        const midY = ty + (py - ty) * 0.54;
        return `M ${tx.toFixed(1)} ${ty.toFixed(1)} C ${tx.toFixed(1)} ${midY.toFixed(1)}, ${px.toFixed(1)} ${midY.toFixed(1)}, ${px.toFixed(1)} ${py.toFixed(1)}`;
      }

      // Row 2: route to exact channel x-coordinate ABOVE Row 1, then drop straight down
      // through the open gap between Row 1 boxes so no line ever crosses text or boxes.
      const channelTopY = Math.max(ty + 18, row1Top - 16);
      const midY = ty + (channelTopY - ty) * 0.55;
      const cornerR = Math.min(10, Math.abs(py - row1Bottom) * 0.4);
      const entryY = Math.min(channelTopY, py - cornerR);
      return [
        `M ${tx.toFixed(1)} ${ty.toFixed(1)}`,
        `C ${tx.toFixed(1)} ${midY.toFixed(1)}, ${px.toFixed(1)} ${midY.toFixed(1)}, ${px.toFixed(1)} ${entryY.toFixed(1)}`,
        `L ${px.toFixed(1)} ${py.toFixed(1)}`
      ].join(' ');
    }

    function drawMap(animate = false) {
      clearTimers();

      const matchingNodes = nodeLinks.filter((node) => {
        const techSet = nodeTechMap.get(node);
        return techSet && techSet.has(activeTech);
      });
      const activeBtn = techButtons.find((b) => normalizeTech(b.dataset.tech || '') === activeTech);
      const activeLabel = activeBtn ? activeBtn.textContent.trim() : activeTech;

      // Update aria-pressed
      techButtons.forEach((btn) => {
        const match = normalizeTech(btn.dataset.tech || '') === activeTech;
        btn.setAttribute('aria-pressed', String(match));
      });

      // Update accessible summary text
      if (statusEl) {
        const n = matchingNodes.length;
        statusEl.innerHTML = `<strong>${activeLabel}</strong>: used in ${n} ${n === 1 ? 'project' : 'projects'} out of ${nodeLinks.length}`;
      }

      // Desktop SVG lines
      const isDesktop = window.matchMedia('(min-width: 768px)').matches;
      if (svg) {
        svg.innerHTML = '';
      }

      if (!isDesktop || !svg) {
        nodeLinks.forEach((node) => {
          const isMatch = matchingNodes.includes(node);
          node.classList.toggle('is-match', isMatch);
          node.classList.toggle('is-dim', !isMatch);
        });
        mapStage.classList.add('is-ready');
        return;
      }

      const stageRect = mapStage.getBoundingClientRect();
      if (stageRect.width === 0 || stageRect.height === 0) return;

      svg.setAttribute('viewBox', `0 0 ${stageRect.width} ${stageRect.height}`);
      svg.setAttribute('width', String(Math.round(stageRect.width)));
      svg.setAttribute('height', String(Math.round(stageRect.height)));

      // Measure Row 1 bounds so Row 2 channels stay strictly outside Row 1 boxes
      const row1Rects = nodeLinks.slice(0, 5).map((el) => el.getBoundingClientRect());
      const row1Top = Math.min(...row1Rects.map((r) => r.top - stageRect.top));
      const row1Bottom = Math.max(...row1Rects.map((r) => r.bottom - stageRect.top));

      const inactiveFrag = document.createDocumentFragment();
      const activeFrag = document.createDocumentFragment();
      const activeLines = [];

      techButtons.forEach((btn) => {
        const techKey = normalizeTech(btn.dataset.tech || '');
        const btnRect = btn.getBoundingClientRect();
        const isCurrent = techKey === activeTech;

        nodeLinks.forEach((node, idx) => {
          const techSet = nodeTechMap.get(node);
          if (!techSet || !techSet.has(techKey)) return;
          const nodeRect = node.getBoundingClientRect();
          const isRowTwo = idx >= 5;
          const d = computePath(stageRect, btnRect, nodeRect, isRowTwo, row1Top, row1Bottom);

          const path = document.createElementNS(SVG_NS, 'path');
          path.setAttribute('d', d);
          path.setAttribute('data-tech', techKey);
          path.setAttribute('data-node', String(idx));
          path.setAttribute('class', isCurrent ? 'map-line is-active' : 'map-line');

          if (isCurrent) {
            activeFrag.appendChild(path);
            activeLines.push({ path, node });
          } else {
            inactiveFrag.appendChild(path);
          }
        });
      });

      // Inactive lines behind active lines
      svg.appendChild(inactiveFrag);
      svg.appendChild(activeFrag);

      if (animate && !reducedMotion) {
        // Start matching nodes neutral/dimmed and light up one by one within 1.4s
        nodeLinks.forEach((node) => {
          node.classList.remove('is-match');
          node.classList.add('is-dim');
        });
        mapStage.classList.add('is-ready');

        const totalLines = activeLines.length || 1;
        const maxStagger = Math.min(480, (totalLines - 1) * 110);
        const stepDelay = totalLines > 1 ? maxStagger / (totalLines - 1) : 0;
        const drawDuration = 580; // max ~480 + 580 = 1060ms (< 1.4s)

        activeLines.forEach(({ path, node }, i) => {
          const len = path.getTotalLength();
          path.style.strokeDasharray = `${len}`;
          path.style.strokeDashoffset = `${len}`;
          path.style.transition = 'none';

          const t = setTimeout(() => {
            path.getBoundingClientRect();
            path.style.transition = `stroke-dashoffset ${drawDuration}ms cubic-bezier(0.22, 1, 0.36, 1)`;
            path.style.strokeDashoffset = '0';

            const lightT = setTimeout(() => {
              node.classList.remove('is-dim');
              node.classList.add('is-match');
            }, Math.round(drawDuration * 0.55));
            drawTimers.push(lightT);
          }, Math.round(i * stepDelay));
          drawTimers.push(t);
        });
      } else {
        nodeLinks.forEach((node) => {
          const isMatch = matchingNodes.includes(node);
          node.classList.toggle('is-match', isMatch);
          node.classList.toggle('is-dim', !isMatch);
        });
        mapStage.classList.add('is-ready');
      }
    }

    let previewTech = null;

    function clearPreview() {
      previewTech = null;
      if (svg) {
        $$('path.map-line.is-preview', svg).forEach((p) => p.classList.remove('is-preview'));
      }
      nodeLinks.forEach((node) => node.classList.remove('is-preview'));
    }

    function applyPreview(techKey) {
      clearPreview();
      if (!techKey || techKey === activeTech) return;
      if (!window.matchMedia('(min-width: 768px)').matches) return;
      previewTech = techKey;
      if (svg) {
        $$(`path.map-line[data-tech="${techKey}"]`, svg).forEach((p) => {
          p.classList.add('is-preview');
          svg.appendChild(p); // float preview line above inactive lines
        });
        // Keep active lines on top
        $$('path.map-line.is-active', svg).forEach((p) => svg.appendChild(p));
      }
      nodeLinks.forEach((node) => {
        const techSet = nodeTechMap.get(node);
        if (techSet && techSet.has(techKey)) {
          node.classList.add('is-preview');
        }
      });
    }

    techButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = normalizeTech(btn.dataset.tech || '');
        clearPreview();
        if (next === activeTech) return;
        activeTech = next;
        drawMap(!reducedMotion);
      });

      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        if (!reducedMotion) applyPreview(normalizeTech(btn.dataset.tech || ''));
      });

      btn.addEventListener('pointerleave', () => {
        if (previewTech) clearPreview();
      });
    });

    // Redraw cleanly on initial paint, after fonts load, and on resize
    requestAnimationFrame(() => {
      if (!hasAnimatedInitial) {
        hasAnimatedInitial = true;
        drawMap(!reducedMotion);
      }
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => drawMap(false));
    }

    function scheduleRedraw() {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = null;
        drawMap(false);
      });
    }

    window.addEventListener('resize', scheduleRedraw, { passive: true });
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(scheduleRedraw);
      ro.observe(mapStage);
    }
  }

  /* ------------------------------------------------------------------------
     Projects Page - Real-Time Search & Filter (counts ALL projects)
     ------------------------------------------------------------------------ */
  const projectItems = $$('.project-item');
  const filterBtns = $$('.filter-btn');
  const searchInput = $('#projectSearch');
  const countEl = $('#projectCount');
  const emptyEl = $('#projectEmpty');
  const resetBtn = $('#resetFilters');
  const groupSections = $$('[data-project-group]');
  const panelPairs = $$('.panel-pair');

  if (projectItems.length) {
    let activeFilter = 'all';

    function applyFilters() {
      const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      let visibleTotal = 0;

      projectItems.forEach((item) => {
        const tags = (item.dataset.tags || '').toLowerCase();
        const text = item.textContent.toLowerCase();
        const matchTag = activeFilter === 'all' || tags.split(/\s+/).includes(activeFilter);
        const matchQuery = !query || text.includes(query);
        const show = matchTag && matchQuery;
        item.hidden = !show;
        if (show) visibleTotal += 1;
      });

      // Collapse empty pairs and expand solo pairs to full width so no half-width gap appears
      panelPairs.forEach((pair) => {
        const visibleInPair = $$('.project-item', pair).filter((el) => !el.hidden).length;
        pair.hidden = visibleInPair === 0;
        pair.classList.toggle('is-solo', visibleInPair === 1);
      });

      groupSections.forEach((section) => {
        const hasVisible = $$('.project-item', section).some((el) => !el.hidden);
        section.hidden = !hasVisible;
      });

      if (countEl) {
        countEl.textContent = `Showing ${visibleTotal} of ${projectItems.length} projects`;
      }
      if (emptyEl) {
        emptyEl.hidden = visibleTotal > 0;
      }
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = (btn.dataset.filter || 'all').toLowerCase();
        filterBtns.forEach((b) => {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        applyFilters();
      });
    });

    searchInput?.addEventListener('input', applyFilters);

    resetBtn?.addEventListener('click', () => {
      activeFilter = 'all';
      if (searchInput) searchInput.value = '';
      filterBtns.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.filter === 'all'));
      });
      applyFilters();
      searchInput?.focus();
    });

    // Keyboard shortcut: "/" focuses project search
    document.addEventListener('keydown', (e) => {
      const active = document.activeElement;
      const inField = active && ['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName);
      if (e.key === '/' && !inField && searchInput) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      } else if (e.key === 'Escape' && active === searchInput) {
        searchInput.value = '';
        applyFilters();
        searchInput.blur();
      }
    });

    applyFilters();
  }

  /* ------------------------------------------------------------------------
     Contact Form - Cloudflare Worker API (submission code & fields unchanged)
     ------------------------------------------------------------------------ */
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

  const contactForm = $('#contactForm');
  const formStatus = $('#formStatus');
  const emailInput = contactForm ? contactForm.querySelector('#email') : null;
  const emailError = contactForm ? contactForm.querySelector('#emailError') : null;

  const STATUS_ICONS = {
    success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
  };

  function setFormStatus(type, message) {
    if (!formStatus) return;
    formStatus.className = type ? `form-status is-${type}` : 'form-status';
    formStatus.setAttribute('role', type === 'error' ? 'alert' : 'status');
    formStatus.innerHTML = '';
    if (!message) return;
    if (STATUS_ICONS[type]) {
      formStatus.insertAdjacentHTML('beforeend', STATUS_ICONS[type]);
    }
    const span = document.createElement('span');
    span.textContent = message;
    formStatus.appendChild(span);
  }

  function clearEmailError() {
    if (emailInput) {
      emailInput.removeAttribute('aria-invalid');
    }
    if (emailError) {
      emailError.textContent = '';
      emailError.hidden = true;
    }
  }

  function revealStatus() {
    if (!formStatus) return;
    // Dismiss mobile on-screen keyboard so the banner is never covered
    const isMobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
    if (isMobile && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    formStatus.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
  }

  if (contactForm) {
    emailInput?.addEventListener('input', () => {
      if (emailInput.getAttribute('aria-invalid') === 'true') {
        clearEmailError();
        if (formStatus?.classList.contains('is-error')) {
          setFormStatus('', '');
        }
      }
    });

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      clearEmailError();

      if (emailInput) {
        const emailCheck = validateContactEmail(emailInput.value);
        if (!emailCheck.valid) {
          emailInput.setAttribute('aria-invalid', 'true');
          if (emailError) {
            emailError.textContent = emailCheck.message;
            emailError.hidden = false;
          }
          setFormStatus('error', 'Please check your email address and try again.');
          const isMobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
          if (isMobile) {
            revealStatus();
          } else {
            emailInput.focus();
          }
          return;
        }
      }

      setFormStatus('', 'Sending your message...');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
      if (window.matchMedia('(max-width: 767px), (pointer: coarse)').matches) {
        revealStatus();
      }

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
          setFormStatus('success', 'Message sent. I will reply within 24 hours.');
          clearEmailError();
          contactForm.reset();
          revealStatus();
        } else {
          throw new Error('Form submission failed');
        }
      } catch (err) {
        setFormStatus('error', 'Could not send message. Please try again or reach out on LinkedIn.');
        revealStatus();
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  }

  /* ------------------------------------------------------------------------
     Resume Print Button
     ------------------------------------------------------------------------ */
  const printBtn = $('#printResumeBtn');
  printBtn?.addEventListener('click', () => window.print());

  /* ------------------------------------------------------------------------
     404 Missing Path Helper
     ------------------------------------------------------------------------ */
  const missingPath = $('#missingPath');
  if (missingPath) {
    missingPath.textContent = window.location.pathname || '/';
  }
})();
