(() => {
  'use strict';
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#main-navigation');
  const mobileMenu = matchMedia('(max-width: 680px)');
  const compactMenu = matchMedia('(max-width: 1280px)');
  const watchMedia = (query, listener) => {
    if (query.addEventListener) query.addEventListener('change', listener);
    else query.addListener(listener);
  };
  const pageRegions = [...document.querySelectorAll('main, .site-footer, .mobile-contact-bar, .floating-contact, .floating-social')];
  function setMenuBackground(open) {
    const immersive = open && mobileMenu.matches;
    document.body.classList.toggle('menu-is-open', immersive);
    pageRegions.forEach(region => { region.inert = immersive; });
  }
  function closeMenu() {
    menu?.setAttribute('aria-expanded', 'false');
    menu?.setAttribute('aria-label', 'Abrir menú');
    nav?.classList.remove('open');
    setMenuBackground(false);
  }
  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('open', open);
    setMenuBackground(open);
    if (open) nav.querySelector('a')?.focus({ preventScroll: true });
  });
  nav?.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') {
      closeMenu(); menu.focus();
    }
    if (event.key === 'Tab' && compactMenu.matches && menu?.getAttribute('aria-expanded') === 'true') {
      const stops = [menu, ...nav.querySelectorAll('a[href]')];
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    }
  });
  document.addEventListener('click', event => {
    if (menu?.getAttribute('aria-expanded') === 'true' && !nav.contains(event.target) && !menu.contains(event.target)) closeMenu();
  });
  document.addEventListener('touchmove', event => {
    if (document.body.classList.contains('menu-is-open') && !nav.contains(event.target)) event.preventDefault();
  }, { passive: false });
  watchMedia(compactMenu, closeMenu);
  watchMedia(mobileMenu, closeMenu);
  window.addEventListener('pageshow', closeMenu);
  function updateEditingState() {
    const active = document.activeElement;
    document.body.classList.toggle('is-editing', !!active?.matches('input:not([type=checkbox]), textarea, select'));
  }
  document.addEventListener('focusin', updateEditingState);
  document.addEventListener('focusout', () => requestAnimationFrame(updateEditingState));

  const clientControl = document.querySelector('.client-pause');
  const clientTrack = document.querySelector('.client-track');
  if (clientTrack) {
    // Animated transforms do not reliably trigger native lazy image loading.
    // Prepare both halves before moving so no user interaction is needed.
    const ready = image => new Promise(resolve => {
      const decode = () => {
        if (image.naturalWidth && image.decode) image.decode().catch(() => {}).then(resolve);
        else resolve();
      };
      if (image.complete) decode();
      else {
        image.addEventListener('load', decode, { once: true });
        image.addEventListener('error', resolve, { once: true });
      }
    });
    Promise.all([...clientTrack.querySelectorAll('img')].map(ready)).then(() => {
      clientTrack.classList.remove('is-loading');
    });
  }
  clientControl?.addEventListener('click', () => {
    const paused = clientControl.getAttribute('aria-pressed') !== 'true';
    clientControl.setAttribute('aria-pressed', String(paused));
    clientControl.textContent = paused ? 'Reanudar movimiento' : 'Pausar movimiento';
    clientTrack.classList.toggle('is-paused', paused);
  });

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function setPlaybackIcon(button, paused) {
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('aria-hidden', 'true');
    icon.setAttribute('focusable', 'false');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', paused ? 'M9 5 19 12 9 19Z' : 'M9 5v14M15 5v14');
    path.setAttribute('fill', paused ? 'currentColor' : 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.8');
    icon.append(path);
    button.replaceChildren(icon);
  }
  const cycles = [];
  document.querySelectorAll('.photo-cycle').forEach(container => {
    const frames = JSON.parse(container.dataset.frames || '[]');
    const metadata = JSON.parse(container.dataset.frameMeta || '[]');
    if (frames.length < 2) return;
    const control = container.querySelector('.photo-pause');
    const counter = container.querySelector('.photo-count');
    const state = { visible: false, paused: reducedMotion.matches, index: 0, busy: false };
    function updateControl() {
      setPlaybackIcon(control, state.paused);
      control.setAttribute('aria-pressed', String(state.paused));
      control.setAttribute('aria-label', `${state.paused ? 'Reanudar' : 'Pausar'} fotografías de ${container.dataset.caption}`);
    }
    control.addEventListener('click', () => { state.paused = !state.paused; updateControl(); });
    updateControl();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { state.visible = entry.isIntersecting; }, { threshold: 0.15 }).observe(container);
    } else state.visible = true;
    async function advance() {
      if (state.paused || !state.visible || document.hidden || state.busy) return;
      state.busy = true;
      const next = (state.index + 1) % frames.length;
      const previous = container.querySelector('img');
      const incoming = new Image();
      const info = metadata[next];
      incoming.alt = info?.alt || previous.alt;
      incoming.width = info?.width || previous.width;
      incoming.height = info?.height || previous.height;
      incoming.className = 'incoming-photo';
      if (info?.position) incoming.style.objectPosition = info.position;
      if (info?.srcset) incoming.srcset = info.srcset;
      if (previous.sizes) incoming.sizes = previous.sizes;
      incoming.src = frames[next];
      try {
        if (incoming.decode) await incoming.decode();
        else if (!incoming.complete) await new Promise((resolve,reject) => { incoming.onload = resolve; incoming.onerror = reject; });
        if (!incoming.naturalWidth) throw new Error('Image unavailable');
        if (state.paused || document.hidden) return;
        container.insertBefore(incoming, container.firstChild);
        const motion = incoming.animate?.([
          { transform: 'translateX(100%)', opacity: 0.5 },
          { transform: 'translateX(0)', opacity: 1 }
        ], { duration: 850, easing: 'cubic-bezier(.25,.1,.25,1)' });
        if (motion) await motion.finished;
        previous.remove();
        incoming.classList.remove('incoming-photo');
        state.index = next;
        counter.textContent = `${next + 1} / ${frames.length}`;
        const caption = container.closest('figure')?.querySelector('[data-photo-caption]');
        if (caption && info?.caption) caption.textContent = info.caption;
      } catch (_) {
        incoming.remove();
      } finally { state.busy = false; }
    }
    cycles.push({ state, updateControl });
    setInterval(advance, 6000);
  });
  watchMedia(reducedMotion, event => {
    cycles.forEach(({ state, updateControl }) => { state.paused = event.matches; updateControl(); });
  });

  function record(event) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event });
  }
  document.querySelectorAll('a.whatsapp').forEach(link => {
    link.addEventListener('click', () => record('ae_whatsapp_click'));
  });
  document.querySelectorAll('a[data-social]').forEach(link => {
    link.addEventListener('click', () => record(`ae_${link.dataset.social}_click`));
  });

})();
