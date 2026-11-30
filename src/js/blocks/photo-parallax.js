export function initScrollParallax() {
  const covers = [...document.querySelectorAll('[data-parallax]')];
  const wordmark = document.querySelector('[data-wordmark-reveal]');
  if (!covers.length && !wordmark) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 1100px) and (hover: hover) and (pointer: fine)');
  const supportsScrollReveal = CSS.supports('view-timeline: --wordmark block') &&
    CSS.supports('animation-timeline: --wordmark') && CSS.supports('animation-range: entry 0% entry 100%');
  let frame = 0;

  function update() {
    frame = 0;
    const viewport = document.documentElement.clientHeight;
    const bounds = covers.map(cover => cover.getBoundingClientRect());
    const logoBounds = wordmark?.dataset.wordmarkReveal === 'native' ? null : wordmark?.getBoundingClientRect();
    bounds.forEach(({ top, height }, index) => {
      const progress = Math.max(0, Math.min(1, (viewport - top) / (viewport + height)));
      covers[index].style.setProperty('--photo-offset', (progress * 15 - 7.5).toFixed(3) + '%');
    });
    if (logoBounds) {
      const remaining = Math.max(0, Math.min(logoBounds.height, logoBounds.bottom - viewport));
      // From one full logo height below its frame on entry to flush at page end.
      const offset = remaining < 1 ? 0 : remaining;
      wordmark.style.setProperty('--wordmark-offset', offset.toFixed(2) + 'px');
    }
  }

  function schedule(event) {
    document.documentElement.classList.toggle('smooth-parallax', event.type === 'scroll');
    if (!frame) frame = requestAnimationFrame(update);
  }

  function syncMotion() {
    if (reduced.matches) {
      document.documentElement.classList.remove('smooth-parallax');
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('pageshow', schedule);
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      if (wordmark) {
        wordmark.dataset.wordmarkReveal = desktop.matches ? 'eased' : (supportsScrollReveal ? 'native' : 'direct');
      }
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      window.addEventListener('pageshow', schedule);
      update();
    }
  }

  reduced.addEventListener('change', syncMotion);
  if (wordmark) desktop.addEventListener('change', syncMotion);
  syncMotion();
}
