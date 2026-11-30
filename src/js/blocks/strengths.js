import { createSlideMotion } from '../slide-motion.js';

export function initStrengths(section) {
  const stage = section.querySelector('.strengths__stage');
  const copies = [...stage.querySelectorAll('.strengths__copy')];
  const steps = [...stage.querySelectorAll('button[data-step]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = false;
  let progress;
  const motion = createSlideMotion({
    surface: stage, tracks: [stage.querySelector('.strengths__photos')], reduced,
    onSelect: select, onGestureChange: syncProgress, duration: 750,
  });

  function syncProgress() {
    if (!inView || document.hidden || reduced.matches || motion.dragging || stage.querySelector(':focus-visible')) {
      progress.pause();
    } else if (progress.playState === 'paused') {
      progress.play();
    }
  }

  function select(active) {
    copies.forEach((copy, i) => {
      copy.inert = i !== active;
      copy.classList.toggle('is-active', i === active);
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
    progress.onfinish = () => motion.step(1);
    syncProgress();
  }

  stage.addEventListener('click', event => {
    const step = event.target.closest('button[data-step]');
    if (step) motion.goTo(Number(step.dataset.step));
  });
  stage.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    motion.step(event.key === 'ArrowRight' ? 1 : -1);
  });
  stage.addEventListener('focusin', syncProgress);
  stage.addEventListener('focusout', () => queueMicrotask(syncProgress));

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting && entry.intersectionRatio >= .35;
    syncProgress();
  }, { threshold: [0, .35] }).observe(section);
  document.addEventListener('visibilitychange', syncProgress);
  reduced.addEventListener('change', syncProgress);
  section.setAttribute('data-slider', '');
  select(0);
}
