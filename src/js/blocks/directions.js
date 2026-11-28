export function initDirections(section) {
  const covers = [...section.querySelectorAll('.directions__cover')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  function update() {
    frame = 0;
    const viewport = document.documentElement.clientHeight;
    const bounds = covers.map(cover => cover.getBoundingClientRect());
    bounds.forEach(({ top, height }, index) => {
      const progress = Math.max(0, Math.min(1, (viewport - top) / (viewport + height)));
      covers[index].style.setProperty('--photo-offset', (progress * 15 - 7.5).toFixed(3) + '%');
    });
  }

  function schedule(event) {
    section.classList.toggle('smooth-parallax', event.type === 'scroll');
    if (!frame) frame = requestAnimationFrame(update);
  }

  function syncMotion() {
    if (reduced.matches) {
      section.classList.remove('smooth-parallax');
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
