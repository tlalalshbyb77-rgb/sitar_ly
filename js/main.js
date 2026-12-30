/* ==========================================================================
   SITAR.LY — main.js (vanilla JS, no dependencies)
   Configure the WhatsApp number below in international format (a leading "+"
   is fine — it is stripped automatically before building wa.me links).
   ========================================================================== */
(() => {
  'use strict';

  const SITAR_CONFIG = {
    whatsappNumber: '+218926654916',
    whatsappHandle: '@sitar_ly'
  };
  const waNumber = String(SITAR_CONFIG.whatsappNumber || '').replace(/\D/g, '');

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------
     Header: solid background after scrolling + mobile menu
     --------------------------------------------------------------------- */
  const header = $('.site-header');
  let headerScrolled;
  const onScroll = () => {
    if (!header) return;
    const scrolled = window.scrollY > 24;
    if (scrolled !== headerScrolled) {
      header.classList.toggle('scrolled', scrolled);
      headerScrolled = scrolled;
    }
  };
  if (header) {
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------------------------------------------------------------
     Initial hash landing (e.g. index.html?project=…#contact from a product
     page). Jump straight to the target once everything is laid out; skip when
     the browser has already restored a scroll position.
     --------------------------------------------------------------------- */
  let landedHash = '';
  const landOnHash = () => {
    const raw = window.location.hash.slice(1);
    if (!raw) return;
    // Skip if the browser restored a scroll position or the visitor already moved on.
    if (window.scrollY > 4 && landedHash !== raw) return;
    let target = null;
    try { target = document.getElementById(decodeURIComponent(raw)); }
    catch (error) { target = document.getElementById(raw); }
    if (!target) return;
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    target.scrollIntoView();
    onScroll();
    root.style.scrollBehavior = previous;
    landedHash = raw;
  };
  landOnHash();
  window.addEventListener('load', landOnHash);

  const menuBtn = $('.menu-toggle');
  const navLinks = $('#nav-links');
  if (menuBtn && navLinks) {
    const setMenu = (open, returnFocus = false) => {
      navLinks.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
      document.body.classList.toggle('menu-open', open);
      if (!open && returnFocus) menuBtn.focus();
    };
    const isOpen = () => menuBtn.getAttribute('aria-expanded') === 'true';

    menuBtn.addEventListener('click', () => setMenu(!isOpen()));
    navLinks.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) setMenu(false, true);
    });
    document.addEventListener('click', (event) => {
      if (isOpen() && !navLinks.contains(event.target) && !menuBtn.contains(event.target)) setMenu(false);
    });
    const desktop = window.matchMedia('(min-width: 961px)');
    const onBreakpoint = (event) => { if (event.matches) setMenu(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onBreakpoint);
    else if (desktop.addListener) desktop.addListener(onBreakpoint);
  }

  /* ---------------------------------------------------------------------
     Scroll reveal (content is visible by default when JS is off)
     --------------------------------------------------------------------- */
  const revealItems = $$('.reveal');
  if (revealItems.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((el) => el.classList.add('visible'));
    } else {
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
      revealItems.forEach((el) => observer.observe(el));
    }
  }

  /* ---------------------------------------------------------------------
     Solutions switcher (accessible tabs)
     --------------------------------------------------------------------- */
  const tabs = $$('.solution');
  const solutionImage = $('#solution-image');
  if (tabs.length && solutionImage) {
    const stage = document.createElement('div');
    stage.className = 'solution-stage';
    solutionImage.before(stage);
    stage.append(solutionImage);
    let request = 0;
    let overlay = null;
    let transition = null;
    let selectedIndex = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
    const preloaded = new Set();
    const preload = (src) => {
      if (!src || preloaded.has(src)) return;
      preloaded.add(src);
      const img = new Image();
      img.src = src;
    };
    const selectTab = (index, { focus = false, animate = true } = {}) => {
      tabs.forEach((tab, i) => {
        const active = i === index;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        if (active && focus) tab.focus();
      });
      const tab = tabs[index];
      if (index === selectedIndex) return;
      selectedIndex = index;
      const currentRequest = ++request;
      if (transition) transition.cancel();
      if (overlay) overlay.remove();
      transition = null;
      overlay = null;
      const nextSrc = tab.dataset.src;
      const nextSrcset = tab.dataset.srcset || '';
      const nextAlt = tab.dataset.alt || tab.textContent.trim();
      const panel = $('#solution-panel');
      preload(nextSrc);
      if (panel) panel.setAttribute('aria-labelledby', tab.id);
      const swap = () => {
        if (nextSrcset) solutionImage.srcset = nextSrcset;
        else solutionImage.removeAttribute('srcset');
        solutionImage.src = nextSrc;
        solutionImage.alt = nextAlt;
      };
      const incoming = new Image();
      incoming.alt = '';
      incoming.setAttribute('aria-hidden', 'true');
      incoming.className = 'solution-incoming';
      incoming.sizes = solutionImage.sizes || '100vw';
      if (nextSrcset) incoming.srcset = nextSrcset;
      incoming.src = nextSrc;
      const show = async () => {
        try { await incoming.decode(); }
        catch { return; }
        if (currentRequest !== request) return;
        if (!animate || reduceMotion || !stage.animate) { swap(); return; }
        overlay = incoming;
        stage.append(incoming);
        transition = incoming.animate([
          { opacity: 0, transform: 'scale(1.035)' },
          { opacity: 1, transform: 'scale(1)' }
        ], { duration: 420, easing: 'cubic-bezier(.22,.75,.2,1)', fill: 'both' });
        try { await transition.finished; } catch { return; }
        if (currentRequest !== request) return;
        swap();
        incoming.remove();
        overlay = null;
        transition = null;
      };
      show();
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectTab(index, { animate: true }));
      tab.addEventListener('keydown', (event) => {
        const keys = ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
        if (!keys.includes(event.key)) return;
        event.preventDefault();
        let next = index;
        if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') next = (index + 1) % tabs.length;
        if (event.key === 'ArrowUp' || event.key === 'ArrowRight') next = (index - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        selectTab(next, { focus: true, animate: true });
      });
    });

    // Warm the cache for the remaining images once the page is idle
    const warm = () => tabs.forEach((tab) => preload(tab.dataset.src));
    if ('requestIdleCallback' in window) window.requestIdleCallback(warm, { timeout: 3500 });
    else window.addEventListener('load', () => window.setTimeout(warm, 1200), { once: true });
  }

  /* ---------------------------------------------------------------------
     Projects gallery (native <dialog>)
     --------------------------------------------------------------------- */
  const gallery = $('#gallery');
  if (gallery && typeof gallery.showModal === 'function') {
    const galleryImg = $('img', gallery);
    const galleryCaption = $('.gallery-caption', gallery);
    const closeBtn = $('.close-modal', gallery);
    let lastTrigger = null;

    $$('.project').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        lastTrigger = trigger;
        galleryImg.src = trigger.dataset.full || '';
        galleryImg.alt = trigger.dataset.alt || $('img', trigger)?.alt || '';
        if (galleryCaption) galleryCaption.textContent = trigger.dataset.caption || '';
        gallery.showModal();
        if (closeBtn) closeBtn.focus();
      });
    });

    const closeGallery = () => gallery.close();
    if (closeBtn) closeBtn.addEventListener('click', closeGallery);
    gallery.addEventListener('click', (event) => { if (event.target === gallery) closeGallery(); });
    gallery.addEventListener('close', () => {
      galleryImg.removeAttribute('src');
      if (lastTrigger) lastTrigger.focus();
    });
  }

  /* ---------------------------------------------------------------------
     Footer year
     --------------------------------------------------------------------- */
  $$('.js-year').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  /* ---------------------------------------------------------------------
     Quote form: prefill from URL / offer cards, validate, send to WhatsApp
     --------------------------------------------------------------------- */
  const form = $('#quote-form');
  const params = new URLSearchParams(window.location.search);
  const setSelect = (name, value) => {
    if (!form || !value) return;
    const select = form.elements[name];
    if (!select || select.tagName !== 'SELECT') return;
    const exists = Array.from(select.options).some((option) => option.value === value);
    if (exists) select.value = value;
  };
  setSelect('project', params.get('project'));
  setSelect('curtain', params.get('curtain'));

  $$('[data-offer]').forEach((link) => {
    link.addEventListener('click', () => setSelect('project', link.dataset.offer));
  });

  if (form) {
    const errorBox = $('.form-error', form);
    const statusBox = $('.form-status', form);
    const submitBtn = $('button[type="submit"]', form);
    const fields = {
      name: form.elements.name,
      phone: form.elements.phone,
      project: form.elements.project
    };

    const markInvalid = (field, invalid) => {
      if (!field) return;
      if (invalid) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    };

    const validate = () => {
      const errors = [];
      const nameValue = (fields.name?.value || '').trim();
      const phoneValue = (fields.phone?.value || '').trim();
      const digits = phoneValue.replace(/\D/g, '');

      const nameBad = nameValue.length < 2;
      const phoneBad = !(digits.length >= 9 && digits.length <= 15) || !/^[0-9+()\s-]+$/.test(phoneValue);
      const projectBad = !fields.project?.value;

      markInvalid(fields.name, nameBad);
      markInvalid(fields.phone, phoneBad);
      markInvalid(fields.project, projectBad);

      if (nameBad) errors.push('يرجى كتابة الاسم الكامل.');
      if (phoneBad) errors.push('يرجى إدخال رقم هاتف صحيح (9 أرقام على الأقل).');
      if (projectBad) errors.push('يرجى اختيار نوع المشروع.');
      return errors;
    };

    Object.values(fields).forEach((field) => {
      if (!field) return;
      const clear = () => { markInvalid(field, false); if (errorBox && statusBox) { errorBox.textContent = ''; } };
      field.addEventListener('input', clear);
      field.addEventListener('change', clear);
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (statusBox) statusBox.textContent = '';

      const errors = validate();
      if (errors.length) {
        if (errorBox) errorBox.textContent = errors.join(' ');
        const firstInvalid = Object.values(fields).find((field) => field?.getAttribute('aria-invalid') === 'true');
        if (firstInvalid) firstInvalid.focus();
        return;
      }
      if (errorBox) errorBox.textContent = '';

      if (!waNumber) {
        if (errorBox) errorBox.textContent = `سيُفعّل الإرسال عند إضافة رقم واتساب المرتبط بـ ${SITAR_CONFIG.whatsappHandle}.`;
        return;
      }

      const data = new FormData(form);
      const text = [
        'طلب عرض سعر جديد — SITAR.LY',
        `الاسم: ${String(data.get('name') || '').trim()}`,
        `الهاتف: ${String(data.get('phone') || '').trim()}`,
        `نوع المشروع: ${data.get('project')}`,
        `الستائر: ${data.get('curtain') || 'لم يحدد'}`,
        `الموقع: ${data.get('location') || 'لم يحدد'}`,
        `المقاسات: ${data.get('dimensions') || 'لم تحدد'}`,
        `التفاصيل: ${data.get('details') || 'لا توجد تفاصيل إضافية'}`
      ].join('\n');

      const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;

      // Open WhatsApp in a new tab; if the browser blocks it, navigate in the same tab.
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();

      if (statusBox) {
        statusBox.textContent = 'تم تجهيز طلبك. إذا لم يفتح واتساب، ';
        const retry = document.createElement('a');
        retry.href = url;
        retry.target = '_blank';
        retry.rel = 'noopener noreferrer';
        retry.textContent = 'اضغط هنا لفتح الرسالة';
        statusBox.append(retry, '.');
      }
      if (submitBtn) submitBtn.disabled = false;
      form.reset();
      Object.values(fields).forEach((field) => markInvalid(field, false));
    });
  }
})();
