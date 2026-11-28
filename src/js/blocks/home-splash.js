export function playHomeSplash(splash, revealPage) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const { signal } = listeners;
  const tracks = splash.querySelectorAll('.home-splash__track');
  let revealed = false;
  let timer;

  function finish(immediate = false) {
    if (!revealed) {
      revealed = true;
      clearTimeout(timer);
      revealPage();
    }
    if (immediate || reduced.matches) {
      listeners.abort();
      splash.remove();
    } else {
      splash.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 300, easing: 'ease-out', fill: 'forwards',
      }).onfinish = () => finish(true);
    }
  }

  splash.hidden = false;
  const skip = () => finish(true);
  splash.addEventListener('pointerdown', skip, { signal });
  splash.addEventListener('wheel', skip, { passive: true, signal });
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' || event.key === 'Tab') skip();
  }, { signal });
  window.addEventListener('pagehide', skip, { once: true, signal });
  reduced.addEventListener('change', skip, { signal });

  if (reduced.matches) {
    timer = setTimeout(skip, 250);
    return;
  }

  const end = `translateY(calc(-${splash.dataset.homeSplash} * var(--row)))`;
  const timing = { delay: 350, duration: 3700, endDelay: 250, easing: 'cubic-bezier(.38, 0, .18, 1)', fill: 'forwards' };
  const rolls = Array.from(tracks, track => track.animate([
    { transform: 'translateY(0)' }, { transform: end },
  ], timing));
  rolls[0].onfinish = () => { if (!revealed) finish(); };
}
