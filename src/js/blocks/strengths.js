export function initStrengths(section) {
  const stage = section.querySelector('.strengths__stage');
  const cards = [...stage.querySelectorAll('.strengths__cards article')];
  const photos = [...stage.querySelectorAll('.strengths__photo')];
  const steps = [...stage.querySelectorAll('.strengths__steps [aria-controls]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  let inView = false;
  let progress;
  let gesture;

  function syncProgress() {
    if (!inView || document.hidden || reduced.matches || gesture || stage.querySelector(':focus-visible')) {
      progress.pause();
    } else if (progress.playState === 'paused') {
      progress.play();
    }
  }

  function show(next) {
    active = (next + cards.length) % cards.length;
    cards.forEach((card, i) => {
      card.inert = i !== active;
      photos[i].classList.toggle('is-active', i === active);
      if (i === active) steps[i].setAttribute('aria-current', 'step');
      else steps[i].removeAttribute('aria-current');
    });
    if (progress) {
      progress.onfinish = null;
      progress.cancel();
    }
    progress = steps[active].querySelector('.strengths__progress').animate(
      [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration: 4000, easing: 'linear', fill: 'both' },
    );
    progress.onfinish = () => show(active + 1);
    syncProgress();
  }

  steps.forEach((button, i) => button.addEventListener('click', () => show(i)));
  stage.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(active + (event.key === 'ArrowRight' ? 1 : -1));
    steps[active].focus({ preventScroll: true });
  });
  stage.addEventListener('focusin', syncProgress);
  stage.addEventListener('focusout', () => queueMicrotask(syncProgress));
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button, a')) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    stage.setPointerCapture(event.pointerId);
    syncProgress();
  });
  stage.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    gesture = null;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      show(active + (dx < 0 ? 1 : -1));
    } else syncProgress();
  });
  stage.addEventListener('lostpointercapture', event => {
    if (gesture?.id !== event.pointerId) return;
    gesture = null;
    syncProgress();
  });

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting && entry.intersectionRatio >= .35;
    syncProgress();
  }, { threshold: [0, .35] }).observe(section);
  document.addEventListener('visibilitychange', syncProgress);
  reduced.addEventListener('change', syncProgress);
  section.setAttribute('data-slider', '');
  show(0);
}
