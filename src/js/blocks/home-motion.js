export function initHomeMotion() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !('IntersectionObserver' in window)) return;

  const content = document.querySelectorAll([
    '.intro h2', '.intro p', '.directions__card > *',
    '.principles h2', '.principles p', '.about-preview__photo', '.about-preview__content :is(h2, p, .fx-button)',
    '.consultations__header > *', '.consultations__row', '.blog-preview > :not(ul)', '.blog-preview__topics li',
    '.footer__invitation span', '.footer__messengers a', '.footer__columns > div',
  ].join(', '));

  function reveal(element, order) {
    element.style.setProperty('--entry-order', Math.min(order, 4));
    element.dataset.homeEntry = 'entering';
  }

  const pendingSlides = new Set(document.querySelectorAll('.hero__slide'));
  function revealVisible(entries, observer) {
    const orders = new Map();
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      if (pendingSlides.has(target)) {
        if (target.inert) continue;
        pendingSlides.delete(target);
        target.querySelectorAll('.hero__photo, .hero__copy > *').forEach(reveal);
      } else {
        if (target.dataset.homeEntry !== 'waiting') continue;
        const group = target.closest('section, footer, header, .directions');
        const order = orders.get(group) || 0;
        orders.set(group, order + 1);
        reveal(target, order);
      }
      observer.unobserve(target);
    }
  }

  const heroObserver = new IntersectionObserver(revealVisible);
  const contentObserver = new IntersectionObserver(revealVisible, { rootMargin: '0px 0px -64px 0px' });
  for (const element of document.querySelectorAll('.site-header__logo, .site-header__bar, .hero__controls')) {
    element.dataset.homeEntry = 'waiting';
    heroObserver.observe(element);
  }

  for (const element of content) {
    element.dataset.homeEntry = 'waiting';
    contentObserver.observe(element);
  }

  // The slides share one grid cell. Geometry alone can't identify the selected slide.
  const slideChanges = new MutationObserver(records => {
    for (const { target } of records) {
      if (!pendingSlides.has(target)) continue;
      heroObserver.unobserve(target);
      if (!target.inert) heroObserver.observe(target);
    }
  });
  for (const slide of pendingSlides) {
    if (!slide.inert) heroObserver.observe(slide);
    slideChanges.observe(slide, { attributes: true, attributeFilter: ['aria-hidden'] });
  }

  function finish(element) {
    delete element.dataset.homeEntry;
    element.style.removeProperty('--entry-order');
  }
  function onAnimationEnd(event) {
    if (event.animationName.startsWith('home-entry-')) finish(event.target);
  }
  document.addEventListener('animationend', onAnimationEnd);
  document.addEventListener('animationcancel', onAnimationEnd);
  document.addEventListener('focusin', event => {
    const target = event.target.closest('[data-home-entry]');
    if (target) {
      heroObserver.unobserve(target);
      contentObserver.unobserve(target);
      finish(target);
    }
  });
  reduced.addEventListener('change', () => {
    heroObserver.disconnect();
    contentObserver.disconnect();
    slideChanges.disconnect();
    document.querySelectorAll('[data-home-entry]').forEach(finish);
  }, { once: true });
}
