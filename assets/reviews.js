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
    let paused = reduced.matches;
    let hovering = false;
    let focused = false;
    let timer;
    let scrollTimer;
    const max = () => Math.max(0, track.scrollWidth - track.clientWidth);
    const leftOf = card => card.offsetLeft - cards[0].offsetLeft;
    const current = () => cards.reduce((best, card, index) => Math.abs(leftOf(card) - track.scrollLeft) < Math.abs(leftOf(cards[best]) - track.scrollLeft) ? index : best, 0);
    function showPosition() {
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
    function schedule() {
      clearTimeout(timer);
      if (paused || hovering || focused || document.hidden || section.querySelector('.review-card.is-expanded') || max() < 2) return;
      timer = setTimeout(() => { move(1); schedule(); }, 8500);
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
    controls.querySelector('.review-prev').addEventListener('click', () => { move(-1); schedule(); });
    controls.querySelector('.review-next').addEventListener('click', () => { move(1); schedule(); });
    pause.addEventListener('click', () => { paused = !paused; updatePause(); schedule(); });
    carousel.addEventListener('mouseenter', () => { hovering = matchMedia('(hover: hover)').matches; schedule(); });
    carousel.addEventListener('mouseleave', () => { hovering = false; schedule(); });
    section.addEventListener('focusin', () => { focused = track.contains(document.activeElement); schedule(); });
    section.addEventListener('focusout', () => {
      setTimeout(() => { focused = track.contains(document.activeElement); schedule(); }, 0);
    });
    track.addEventListener('scroll', () => {
      showPosition();
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(schedule, 180);
    }, { passive: true });
    track.addEventListener('touchstart', () => clearTimeout(timer), { passive: true });
    track.addEventListener('touchend', schedule, { passive: true });
    track.addEventListener('touchcancel', schedule, { passive: true });
    track.addEventListener('keydown', event => {
      if (event.target !== track) return;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1); schedule(); }
      if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); goTo(event.key === 'Home' ? 0 : cards.length - 1, true); schedule(); }
    });
    section.querySelectorAll('.review-read-more').forEach(button => {
      button.hidden = false;
      button.addEventListener('click', () => {
        const expanded = button.getAttribute('aria-expanded') !== 'true';
        button.setAttribute('aria-expanded', String(expanded));
        button.textContent = expanded ? 'Mostrar menos' : 'Leer comentario completo';
        button.closest('.review-card').classList.toggle('is-expanded', expanded);
        schedule();
      });
    });
    const mediaChange = event => { paused = event.matches; updatePause(); schedule(); };
    if (reduced.addEventListener) reduced.addEventListener('change', mediaChange);
    else reduced.addListener(mediaChange);
    document.addEventListener('visibilitychange', schedule);
    window.addEventListener('resize', () => { showPosition(); schedule(); });
    controls.hidden = cards.length < 2;
    carousel.classList.add('reviews-enhanced');
    updatePause();
    showPosition();
    schedule();
  });
})();
