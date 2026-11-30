export function initHero(hero) {
  const track = hero.querySelector('.hero__track');
  const slides = [...hero.querySelectorAll('.hero__slide')];
  const dots = [...hero.querySelectorAll('.hero__dots button')];
  const play = hero.querySelector('.hero__play');
  const counter = play.querySelector('[data-counter]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let paused = reduced.matches;
  let progress;
  let swipe = null;
  let motion = null;
  let queued = null;
  let offset = 0;
  let neighbor = null;

  const wrap = value => (value + slides.length) % slides.length;

  function placeNeighbor(slide, direction) {
    if (neighbor === slide && (!slide || slide.dataset.side === (direction > 0 ? 'right' : 'left'))) return;
    if (neighbor !== slide) neighbor?.removeAttribute('data-side');
    neighbor = slide;
    if (slide) slide.dataset.side = direction > 0 ? 'right' : 'left';
  }

  function syncAutoplay() {
    if (paused || document.hidden || swipe || slides[index].contains(document.activeElement) ||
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
    progress.onfinish = () => show(index + 1);
    syncAutoplay();
  }

  function show(next) {
    if (motion) {
      queued = next;
      return;
    }
    const target = wrap(next);
    const direction = Math.sign(next - index);
    const end = target === index ? 0 : -100 * direction;
    if (!end && !offset) {
      placeNeighbor(null);
      restartAutoplay();
      return;
    }
    if (end) placeNeighbor(slides[target], direction);
    index = target;
    for (const [i, slide] of slides.entries()) {
      const active = target === i;
      slide.inert = !active;
      slide.setAttribute('aria-hidden', String(!active));
      if (active) dots[i].setAttribute('aria-current', 'true');
      else dots[i].removeAttribute('aria-current');
    }
    hero.dataset.active = slides[index].id.slice('slide-'.length);
    counter.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');

    function settle() {
      slides.forEach((slide, i) => slide.classList.toggle('is-active', i === index));
      placeNeighbor(null);
      track.style.removeProperty('transform');
      motion?.cancel();
      motion = null;
      offset = 0;
      if (queued !== null) {
        const nextTarget = queued;
        queued = null;
        show(nextTarget);
      }
    }
    if (reduced.matches) {
      settle();
    } else {
      motion = track.animate([
        { transform: `translateX(${offset}%)` },
        { transform: `translateX(${end}%)` },
      ], {
        duration: Math.max(140, Math.abs(end - offset) * 5),
        easing: offset ? 'cubic-bezier(.16,.65,.3,1)' : 'ease-in-out',
        fill: 'both',
      });
      motion.onfinish = settle;
    }
    restartAutoplay();
  }

  function setPaused(value) {
    paused = value;
    play.ariaLabel = paused ? play.dataset.play : play.dataset.pause;
    play.title = play.ariaLabel;
    syncAutoplay();
  }

  dots.forEach((dot, i) => dot.addEventListener('click', () => show(i)));
  play.addEventListener('click', () => setPaused(!paused));
  hero.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const next = index + (event.key === 'ArrowLeft' ? -1 : 1);
    if (slides[index].contains(document.activeElement)) hero.focus();
    show(next);
  });
  hero.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('a, button')) return;
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY, width: track.clientWidth };
    hero.setPointerCapture(event.pointerId);
    syncAutoplay();
  });

  hero.addEventListener('pointermove', event => {
    if (swipe?.id !== event.pointerId || motion || reduced.matches) return;
    const dx = event.clientX - swipe.x;
    if (!offset && Math.abs(dx) <= Math.max(4, Math.abs(event.clientY - swipe.y))) return;
    offset = Math.max(-100, Math.min(100, dx / swipe.width * 100));
    const direction = dx < 0 ? 1 : -1;
    placeNeighbor(slides[wrap(index + direction)], direction);
    track.style.transform = `translateX(${offset}%)`;
  });

  hero.addEventListener('pointerup', event => {
    if (swipe?.id !== event.pointerId) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      show(index + (dx < 0 ? 1 : -1));
    } else {
      show(index);
    }
  });

  hero.addEventListener('lostpointercapture', event => {
    if (swipe?.id !== event.pointerId) return;
    swipe = null;
    show(index);
  });

  hero.addEventListener('focusin', syncAutoplay);
  hero.addEventListener('focusout', () => queueMicrotask(syncAutoplay));
  const header = document.querySelector('[data-header]');
  if (header) new MutationObserver(syncAutoplay).observe(header, {
    subtree: true, attributes: true, attributeFilter: ['aria-expanded'],
  });
  document.addEventListener('visibilitychange', syncAutoplay);
  reduced.addEventListener('change', () => {
    if (reduced.matches) motion?.finish();
    setPaused(reduced.matches);
  });
  restartAutoplay();
  setPaused(paused);
}
