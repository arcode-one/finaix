import { createSlideMotion } from '../slide-motion.js';

export function initHero(hero) {
  const track = hero.querySelector('.hero__track');
  const slides = [...hero.querySelectorAll('.hero__slide')];
  const dots = [...hero.querySelectorAll('.hero__dots button')];
  const play = hero.querySelector('.hero__play');
  const current = play.querySelector('[data-current]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let paused = reduced.matches;
  let progress;
  const motion = createSlideMotion({
    surface: hero, tracks: [track], reduced, onSelect: select, onGestureChange: syncAutoplay,
  });

  function syncAutoplay() {
    if (paused || document.hidden || motion.dragging || slides[index].contains(document.activeElement) ||
        document.querySelector('[data-header] [aria-expanded="true"]')) {
      progress.pause();
    } else if (progress.playState === 'paused') {
      progress.play();
    }
  }

  function restartAutoplay() {
    if (progress) {
      progress.onfinish = null;
      progress.cancel();
    }
    progress = dots[index].querySelector('.hero__progress').animate([
      { transform: 'scaleX(0)' },
      { transform: 'scaleX(1)' },
    ], { duration: 4000, easing: 'linear', fill: 'both' });
    progress.onfinish = () => motion.step(1);
    syncAutoplay();
  }

  function select(target) {
    index = target;
    for (const [i, slide] of slides.entries()) {
      const active = target === i;
      slide.inert = !active;
      slide.setAttribute('aria-hidden', String(!active));
      if (active) dots[i].setAttribute('aria-current', 'true');
      else dots[i].removeAttribute('aria-current');
    }
    hero.dataset.active = slides[index].id.slice('slide-'.length);
    const number = String(index + 1).padStart(2, '0');
    if (current.textContent !== number) current.textContent = number;

    restartAutoplay();
  }

  function setPaused(value) {
    paused = value;
    play.ariaLabel = paused ? play.dataset.play : play.dataset.pause;
    play.title = play.ariaLabel;
    syncAutoplay();
  }

  dots.forEach((dot, i) => dot.addEventListener('click', () => motion.goTo(i)));
  play.addEventListener('click', () => setPaused(!paused));
  hero.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    if (slides[index].contains(document.activeElement)) hero.focus();
    motion.step(event.key === 'ArrowLeft' ? -1 : 1);
  });
  hero.addEventListener('focusin', syncAutoplay);
  hero.addEventListener('focusout', () => queueMicrotask(syncAutoplay));
  const header = document.querySelector('[data-header]');
  if (header) new MutationObserver(syncAutoplay).observe(header, {
    subtree: true, attributes: true, attributeFilter: ['aria-expanded'],
  });
  document.addEventListener('visibilitychange', syncAutoplay);
  reduced.addEventListener('change', () => {
    setPaused(reduced.matches);
  });
  restartAutoplay();
  setPaused(paused);
}
