export function playHomeSplash(splash, revealPage) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sessionKey = `finaix.${document.body.dataset.page}IntroSeen`;
  let seen = false;
  try {
    seen = sessionStorage.getItem(sessionKey) === '1';
  } catch {
    // The intro still works when the browser disables storage.
  }
  const isReload = performance.getEntriesByType('navigation')[0]?.type === 'reload';
  if (reduced.matches || (seen && !isReload)) {
    splash.remove();
    revealPage();
    return;
  }

  const appearance = 1000;
  const words = splash.classList.contains('home-splash--words');
  const rotation = 1600;
  const hold = 500;
  const fade = 500;
  const fadeAt = appearance + rotation + hold;
  const wasInert = document.body.inert;
  const inputLock = new AbortController();
  let revealed = false;

  function reveal() {
    if (revealed) return;
    revealed = true;
    revealPage();
  }

  function fadeOut() {
    // Restore the scrollbar before the page shows through the fading overlay.
    const root = document.documentElement;
    const top = window.scrollY;
    root.classList.remove('home-splash-open');
    window.addEventListener('scroll', () => {
      if (window.scrollY !== top) window.scrollTo({ top, behavior: 'instant' });
    }, { passive: true, signal: inputLock.signal });
    reveal();
    splash.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: fade, easing: 'ease', fill: 'both',
    });
  }

  function finish() {
    clearTimeout(revealTimer);
    clearTimeout(endTimer);
    reduced.removeEventListener('change', finish);
    window.removeEventListener('pagehide', finish);
    inputLock.abort();
    splash.remove();
    document.documentElement.classList.remove('home-splash-open');
    document.body.inert = wasInert;
    reveal();
  }

  splash.hidden = false;
  document.documentElement.classList.add('home-splash-open');
  document.body.inert = true;

  // Also block custom wheel scrolling and keyboard navigation until the fade ends.
  window.addEventListener('wheel', event => {
    if (!event.ctrlKey && !event.metaKey) event.preventDefault();
  }, { capture: true, passive: false, signal: inputLock.signal });
  window.addEventListener('keydown', event => {
    if ([' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
    }
  }, { signal: inputLock.signal });

  splash.querySelector('.home-splash__content').animate(
    [{ opacity: 0 }, { opacity: 1 }],
    { duration: appearance, easing: 'ease', fill: 'both' },
  );
  // Moving exactly one copy returns the first phrase to the centre.
  const turns = words ? 1 : 2;
  splash.querySelector('.home-splash__track').animate(
    [{ transform: 'translateY(0)' }, { transform: 'translateY(-50%)' }],
    {
      delay: appearance, duration: rotation / turns, iterations: turns,
      easing: words ? 'ease-in-out' : 'linear', fill: 'both',
    },
  );
  // Unlock independently of animation events, including in background tabs.
  const revealTimer = setTimeout(fadeOut, fadeAt);
  const endTimer = setTimeout(finish, fadeAt + fade);
  reduced.addEventListener('change', finish);
  window.addEventListener('pagehide', finish);
  try {
    sessionStorage.setItem(sessionKey, '1');
  } catch {
    // Storage is optional.
  }
}
