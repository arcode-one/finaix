export function initStrengths(section) {
  const stage = section.querySelector('.strengths__stage');
  const heading = stage.querySelector('.strengths__heading');
  const panel = stage.querySelector('.strengths__panel');
  const cards = [...panel.querySelectorAll('article')];
  const photos = [...stage.querySelectorAll('picture')];
  const steps = [...panel.querySelectorAll('button')];
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const intervals = cards.length - 1;
  section.style.setProperty('--intervals', intervals);
  let frame = 0;
  let active = -1;

  function render() {
    frame = 0;
    if (!section.hasAttribute('data-pinned')) return;
    const travel = section.offsetHeight - stage.offsetHeight;
    const position = Math.min(intervals, Math.max(0, -section.getBoundingClientRect().top * intervals / travel));
    const index = Math.floor(position);
    // Hold each scene near its stop, then dissolve directly with the scroll position.
    const t = Math.min(1, Math.max(0, (position - index - .18) / .64));
    const mix = t * t * (3 - 2 * t);
    const selected = mix < .5 ? index : index + 1;
    for (const [i, card] of cards.entries()) {
      photos[i].style.setProperty('--mix', i <= index ? 1 : i === index + 1 ? mix : 0);
      if (selected !== active) {
        card.style.setProperty('--offset', Math.sign(i - selected) * 16 + 'px');
        card.inert = i !== selected;
        if (i === selected) steps[i].setAttribute('aria-current', 'step');
        else steps[i].removeAttribute('aria-current');
      }
    }
    active = selected;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function configure() {
    section.toggleAttribute('data-pinned', motion.matches);
    if (motion.matches) {
      const stacked = getComputedStyle(stage).display === 'flex';
      const height = stacked ? heading.offsetHeight + panel.offsetHeight : Math.max(heading.offsetHeight, panel.offsetHeight);
      const css = getComputedStyle(stage);
      const fits = height + parseFloat(css.paddingTop) + parseFloat(css.paddingBottom) + 24 <= stage.clientHeight;
      section.toggleAttribute('data-pinned', fits);
    }
    if (section.hasAttribute('data-pinned')) render();
    else {
      active = -1;
      for (const card of cards) card.inert = false;
    }
  }
  steps.forEach((button, i) => button.addEventListener('click', () => {
    const top = window.scrollY + section.getBoundingClientRect().top;
    window.scrollTo({ top: top + (section.offsetHeight - stage.offsetHeight) * i / intervals, behavior: 'smooth' });
  }));
  // Keep all four photos decoded by the time the visitor reaches the sticky section.
  const nearby = new IntersectionObserver(([entry]) => {
    window.removeEventListener('scroll', schedule);
    if (entry.isIntersecting) {
      for (const photo of photos) photo.querySelector('img').loading = 'eager';
      window.addEventListener('scroll', schedule, { passive: true });
      schedule();
    }
  }, { rootMargin: '100% 0px' });
  nearby.observe(section);
  window.addEventListener('resize', configure);
  window.addEventListener('pageshow', configure);
  motion.addEventListener('change', configure);
  document.fonts.ready.then(configure);
  configure();
}
