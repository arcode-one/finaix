export function initQuoteFill(quote) {
  if (!CSS.supports('background-clip: text') && !CSS.supports('-webkit-background-clip: text')) return;

  const motion = matchMedia('screen and (prefers-reduced-motion: no-preference) and (forced-colors: none)');
  const touch = matchMedia('(pointer: coarse)');
  const spans = [...quote.querySelectorAll('.statement__ink')];
  let runs = [];
  let totalWidth = 0;
  let frame = 0;
  let position = 0;
  let lastTime = 0;

  function paint(time) {
    frame = 0;
    const { top, height } = quote.getBoundingClientRect();
    const viewport = document.documentElement.clientHeight;
    // Start as the first line enters the lower fifth; finish with the last line near the middle.
    const progress = (viewport * 0.82 - top) / (viewport * 0.32 + height);
    const target = Math.max(0, Math.min(1, progress));
    // Touch scrolling can deliver several frames' worth of movement at once.
    // Ease one continuous position so the next line never starts ahead of the previous one.
    if (time && touch.matches && top < viewport && top + height > 0 &&
        Math.abs(target - position) * totalWidth > 0.5) {
      const elapsed = lastTime ? Math.min(time - lastTime, 50) : 1000 / 60;
      position += (target - position) * (1 - Math.exp(-elapsed / 65));
      lastTime = time;
      frame = requestAnimationFrame(paint);
    } else {
      position = target;
      lastTime = 0;
    }

    const distance = position * totalWidth;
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
    // A mobile browser's changing toolbar can trigger resize during a swipe.
    if (quote.hasAttribute('data-scroll-ink')) onScroll();
    else paint();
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
