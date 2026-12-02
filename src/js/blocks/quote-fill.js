export function initQuoteFill(quote) {
  if (!CSS.supports('background-clip: text') && !CSS.supports('-webkit-background-clip: text')) return;

  const motion = matchMedia('screen and (prefers-reduced-motion: no-preference) and (forced-colors: none)');
  const spans = [...quote.querySelectorAll('.statement__ink')];
  let runs = [];
  let totalWidth = 0;
  let frame = 0;

  function paint() {
    frame = 0;
    const { top, height } = quote.getBoundingClientRect();
    const viewport = document.documentElement.clientHeight;
    // Start as the first line enters the lower fifth; finish with the last line near the middle.
    const progress = (viewport * 0.82 - top) / (viewport * 0.32 + height);
    const distance = progress * totalWidth;
    for (const run of runs) {
      const fill = Math.max(0, Math.min(1, (distance - run.start) / run.width));
      if (fill === run.fill) continue;
      run.span.style.setProperty('--quote-fill', (fill * 100).toFixed(2) + '%');
      run.fill = fill;
    }
  }

  function measure() {
    if (!motion.matches) return;
    runs = [];
    totalWidth = 0;
    for (const span of spans) {
      const width = Array.from(span.getClientRects()).reduce((sum, rect) => sum + rect.width, 0);
      if (!width) continue; // Only the copy visible at the current breakpoint contributes.
      runs.push({ span, width, start: totalWidth });
      totalWidth += width;
    }
    cancelAnimationFrame(frame);
    paint();
    quote.toggleAttribute('data-scroll-ink', totalWidth > 0);
  }

  function onScroll() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  const observer = new ResizeObserver(measure);
  function syncMotion() {
    if (motion.matches) {
      measure();
      observer.observe(quote);
      observer.observe(document.body);
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', measure);
      window.addEventListener('pageshow', measure);
    } else {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      window.removeEventListener('pageshow', measure);
      cancelAnimationFrame(frame);
      frame = 0;
      quote.removeAttribute('data-scroll-ink');
    }
  }

  motion.addEventListener('change', syncMotion);
  document.fonts.ready.then(measure);
  syncMotion();
}
