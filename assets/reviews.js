(() => {
  'use strict';
  document.querySelectorAll('[data-review-carousel]').forEach(carousel => {
    const section = carousel.closest('.reviews-section');
    const track = carousel.querySelector('.reviews-track');
    const cards = [...track.querySelectorAll('.review-card')];
    const controls = section.querySelector('.review-controls');
    const pause = controls.querySelector('.review-pause');
    const position = controls.querySelector('.review-position');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let paused = false;
    let focused = false;
    let keyboardNavigation = false;
    let interacting = false;
    const max = () => Math.max(0, track.scrollWidth - track.clientWidth);
    const leftOf = card => card.offsetLeft - cards[0].offsetLeft;
    const current = () => cards.reduce((best, card, index) => Math.abs(leftOf(card) - track.scrollLeft) < Math.abs(leftOf(cards[best]) - track.scrollLeft) ? index : best, 0);
    function showPosition() {
      if (!track.clientWidth) return;
      const first = cards.findIndex(card => leftOf(card) + card.offsetWidth > track.scrollLeft + 2);
      let last = first;
      while (last + 1 < cards.length && leftOf(cards[last + 1]) < track.scrollLeft + track.clientWidth - 2) last++;
      position.textContent = `${first + 1}${last > first ? '–' + (last + 1) : ''} de ${cards.length}`;
    }
    function updatePause() {
      pause.setAttribute('aria-pressed', String(paused));
      pause.setAttribute('aria-label', `${paused ? 'Reanudar' : 'Pausar'} carrusel de opiniones`);
      pause.querySelector('path').setAttribute('d', paused ? 'M9 5 19 12 9 19Z' : 'M9 5v14M15 5v14');
    }
    function advanceAutomatically() {
      if (!track.clientWidth || paused || focused || interacting || document.hidden || section.querySelector('.review-card.is-expanded') || max() < 2) return;
      move(1);
    }
    function goTo(index, wrap = false) {
      const left = Math.min(max(), Math.max(0, leftOf(cards[index])));
      track.scrollTo({ left, behavior: reduced.matches || wrap ? 'auto' : 'smooth' });
    }
    function move(direction) {
      if (direction > 0 && track.scrollLeft >= max() - 3) goTo(0, true);
      else if (direction < 0 && track.scrollLeft <= 3) goTo(cards.length - 1, true);
      else goTo(Math.max(0, Math.min(cards.length - 1, current() + direction)));
    }
    controls.querySelector('.review-prev').addEventListener('click', () => move(-1));
    controls.querySelector('.review-next').addEventListener('click', () => move(1));
    pause.addEventListener('click', () => { paused = !paused; updatePause(); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Tab') keyboardNavigation = true;
    });
    document.addEventListener('pointerdown', () => {
      keyboardNavigation = false;
      focused = false;
    }, { passive: true });
    section.addEventListener('focusin', () => {
      focused = keyboardNavigation && track.contains(document.activeElement);
    });
    section.addEventListener('focusout', () => {
      setTimeout(() => { focused = keyboardNavigation && track.contains(document.activeElement); }, 0);
    });
    track.addEventListener('scroll', showPosition, { passive: true });
    const startInteraction = () => { interacting = true; keyboardNavigation = false; focused = false; };
    const endInteraction = () => { interacting = false; };
    track.addEventListener('pointerdown', startInteraction, { passive: true });
    window.addEventListener('pointerup', endInteraction, { passive: true });
    window.addEventListener('pointercancel', endInteraction, { passive: true });
    track.addEventListener('touchstart', startInteraction, { passive: true });
    window.addEventListener('touchend', endInteraction, { passive: true });
    window.addEventListener('touchcancel', endInteraction, { passive: true });
    track.addEventListener('keydown', event => {
      if (event.target !== track) return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1); }
      if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); goTo(event.key === 'Home' ? 0 : cards.length - 1, true); }
    });
    section.querySelectorAll('.review-read-more').forEach(button => {
      button.hidden = false;
      button.addEventListener('click', () => {
        const expanded = button.getAttribute('aria-expanded') !== 'true';
        button.setAttribute('aria-expanded', String(expanded));
        button.textContent = expanded ? 'Mostrar menos' : 'Leer comentario completo';
        button.closest('.review-card').classList.toggle('is-expanded', expanded);
      });
    });
    carousel.closest('details')?.addEventListener('toggle', showPosition);
    window.addEventListener('resize', showPosition);
    window.addEventListener('blur', endInteraction);
    controls.hidden = cards.length < 2;
    carousel.classList.add('reviews-enhanced');
    updatePause();
    showPosition();
    // A steady timer also retries after layout changes, touch focus and tab visibility changes.
    // Reduced motion keeps the rotation but replaces animated scrolling with an instant change.
    setInterval(advanceAutomatically, 6000);
  });
})();
