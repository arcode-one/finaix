export function initScrollParallax() {
  const covers = [...document.querySelectorAll('[data-parallax]')];
  const wordmark = document.querySelector('[data-wordmark-reveal]');
  if (!covers.length && !wordmark) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  function update() {
    frame = 0;
    const viewport = document.documentElement.clientHeight;
    const bounds = covers.map(cover => cover.getBoundingClientRect());
    const logoBounds = wordmark?.getBoundingClientRect();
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
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      window.addEventListener('pageshow', schedule);
      update();
    }
  }

  reduced.addEventListener('change', syncMotion);
  syncMotion();
}
