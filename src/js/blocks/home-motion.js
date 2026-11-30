export function initHomeMotion() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !('IntersectionObserver' in window)) return;

  const content = document.querySelectorAll([
    '.intro h2', '.intro p', '.directions__card > *',
    '.principles h2', '.principles p', '.about-preview__photo', '.about-preview__content :is(h2, p, .fx-button)',
    '.consultations > h2', '.consultations > .fx-button', '.consultations__row',
    '.blog-preview__photo', '.blog-preview h2', '.blog-preview__topics li', '.blog-preview__button',
    '.footer__invitation span', '.footer__messengers a', '.footer__columns > div',
  ].join(', '));

  function reveal(element, order) {
    element.style.setProperty('--entry-order', Math.min(order, 4));
    element.dataset.homeEntry = 'entering';
  }

  function revealVisible(entries, observer) {
    const orders = new Map();
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || target.dataset.homeEntry !== 'waiting') continue;
      const group = target.closest('section, footer, .directions');
      const order = orders.get(group) || 0;
      orders.set(group, order + 1);
      reveal(target, order);
      observer.unobserve(target);
    }
  }

  const contentObserver = new IntersectionObserver(revealVisible, { rootMargin: '0px 0px -64px 0px' });

  for (const element of content) {
    element.dataset.homeEntry = 'waiting';
    contentObserver.observe(element);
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
      contentObserver.unobserve(target);
      finish(target);
    }
  });
  reduced.addEventListener('change', () => {
    contentObserver.disconnect();
    document.querySelectorAll('[data-home-entry]').forEach(finish);
  }, { once: true });
}
