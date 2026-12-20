export function initHomeMotion() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !('IntersectionObserver' in window)) return;

  const content = document.querySelectorAll([
    '.intro h2', '.intro p', '.directions__card > *',
    '.principles h2', '.principles p', '.about-preview__photo', '.about-preview__content :is(h2, p, .fx-button)',
    '.consultations > h2', '.consultations > .fx-button', '.consultations__row',
    '.blog-preview__photo', '.blog-preview h2', '.blog-preview__topics li', '.blog-preview__button',
    '.footer__invitation span', '.footer__messengers a', '.footer__columns > div',
    '[data-entry-photo]', '.interior-section > h2', '.interior-columns p',
    '.origin__story > *', '.registers__grid > li', '.founders__story > *', '.founders__card',
    '.family-story__card', '.approach__lead > *', '.approach__conversation > *',
    '.permit-overview :is(h2, p)', '.permit-service', '.france-outlook__highlight', '.permit-faq__item',
    '.talent-nav a span', '.talent-overview__card > *',
    '.talent-category > :is(h3, p)', '.talent-expertise__copy > *',
    '.visitor-overview__copy p', '.visitor-program__facts', '.visitor-conditions tr',
    '.visitor-conditions__note', '.visitor-steps__intro > *',
    '.service-categories article', '.service-expertise__copy p', '.service-team .fx-button',
    '.france-story__copy > *', '.france-topic', '.france-journal__all', '.france-help > div > *',
    '.business-story h2', '.business-copy > *', '.business-card > :is(h3, p, a)',
    '.business-expertise__panel', '.business-steps li', '.blog-preview__content > p',
    '.journal__top > h1', '.journal-lead__copy > *', '.journal-list__heading',
    '.journal-list__topics', '.journal-card', '.story-hero__copy > *',
    '.story-contents', '.story h2', '.story-copy > :not(.chapter--flow ul)', '.story-note h3',
    '.chapter--flow li', '.story-resources__notice',
    '.story-ending__message', '.story-contact > *', '.story-related h2',
  ].join(', '));

  function reveal(element, order) {
    element.style.setProperty('--entry-order', Math.min(order, 4));
    element.dataset.homeEntry = 'entering';
  }

  function revealVisible(entries, observer) {
    const orders = new Map();
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || target.dataset.homeEntry !== 'waiting') continue;
      // Stagger matching rows across the three cards, even when several rows enter together.
      const group = target.parentElement.matches('.talent-category')
        ? target.className || target.tagName
        : target.closest('section, nav, footer, .directions, .permit-faq__column');
      const order = orders.get(group) || 0;
      orders.set(group, order + 1);
      reveal(target, order);
      observer.unobserve(target);
    }
  }

  const contentObserver = new IntersectionObserver(revealVisible, { rootMargin: '0px 0px -64px 0px' });

  // Keep the part of the About introduction already on screen visible at first paint.
  const viewportHeight = document.documentElement.clientHeight;
  const targets = Array.from(content).filter(element => {
    if (!element.closest('.origin')) return true;
    const { top, bottom } = element.getBoundingClientRect();
    return bottom <= 0 || top >= viewportHeight;
  });
  for (const element of targets) {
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
    const targets = [
      event.target.closest('[data-home-entry]'),
      ...event.target.querySelectorAll('[data-home-entry]'),
    ];
    for (const target of targets) {
      if (!target) continue;
      contentObserver.unobserve(target);
      finish(target);
    }
  });
  reduced.addEventListener('change', () => {
    contentObserver.disconnect();
    document.querySelectorAll('[data-home-entry]').forEach(finish);
  }, { once: true });
}
