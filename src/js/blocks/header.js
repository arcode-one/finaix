export function initHeader(header) {
  const compact = matchMedia('(max-width: 1099px)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const bar = header.querySelector('.site-header__bar');
  const nav = header.querySelector('.site-nav');
  const burger = header.querySelector('.site-header__burger');
  const logo = header.querySelector('.site-header__logo');
  const main = document.querySelector('main');
  const menuLabel = burger.ariaLabel;
  const languages = header.querySelector('.language-switch');
  const triggers = [...nav.querySelectorAll('.site-nav__trigger')];
  let current = null;
  let pinned = false;

  // Clamp elastic overscroll so a bounce at either end doesn't reverse the header.
  function scrollPosition() {
    const page = document.documentElement;
    return Math.max(0, Math.min(window.scrollY, page.scrollHeight - page.clientHeight));
  }

  let previousY;
  let revealY;
  const hideDistance = 20;
  // A short trip within the hero should reveal the original transparent header.
  let leftTopZone;
  function updateOnScroll() {
    const y = scrollPosition();
    if (y === 0) leftTopZone = false;
    else if (y >= 2 * header.offsetHeight) leftTopZone = true;
    if (y === 0 || y < previousY || header.classList.contains('is-open')) {
      revealY = y;
      header.classList.toggle('is-scrolled', leftTopZone);
      header.classList.remove('is-away');
    } else if (y > previousY && y - revealY >= hideDistance && !header.querySelector(':focus-visible')) {
      if (current) {
        pinned = false;
        select(null);
      }
      header.classList.add('is-away');
    }
    previousY = y;
  }
  function startScrollTracking() {
    previousY = revealY = scrollPosition();
    header.classList.toggle('is-away', previousY > 0 && !header.classList.contains('is-open') && !header.contains(document.activeElement));
    leftTopZone = previousY >= 2 * header.offsetHeight;
    header.classList.toggle('is-scrolled', leftTopZone);
    header.classList.add('is-scroll-ready');
    document.addEventListener('scroll', updateOnScroll, { passive: true });
    window.addEventListener('resize', updateOnScroll);
  }
  // History scroll restoration can finish after the module runs.
  if (document.readyState === 'complete') requestAnimationFrame(startScrollTracking);
  else window.addEventListener('pageshow', () => requestAnimationFrame(startScrollTracking), { once: true });

  function select(trigger) {
    current = trigger;
    for (const button of triggers) {
      const open = trigger === button;
      button.setAttribute('aria-expanded', String(open));
      button.nextElementSibling.inert = !open;
    }
  }

  function setMobile(open) {
    header.classList.toggle('is-open', open);
    if (main) main.inert = open;
    nav.inert = compact.matches && !open;
    burger.setAttribute('aria-expanded', String(open));
    burger.ariaLabel = open ? burger.dataset.closeLabel : menuLabel;
    pinned = false;
    select(null);
  }

  for (const trigger of triggers) {
    trigger.addEventListener('click', () => {
      const closing = current === trigger && (compact.matches || pinned);
      pinned = !closing;
      select(closing ? null : trigger);
    });
  }

  for (const control of nav.querySelectorAll('.site-nav__trigger, .site-nav__link')) {
    control.addEventListener('pointerenter', event => {
      if (compact.matches || !hover.matches || event.pointerType === 'touch') return;
      const next = control.matches('.site-nav__trigger') ? control : null;
      if (next !== current) pinned = false;
      select(next);
    });
  }
  bar.addEventListener('pointerleave', () => {
    if (!compact.matches && !pinned && !current?.nextElementSibling.contains(document.activeElement)) select(null);
  });
  burger.addEventListener('click', () => setMobile(!header.classList.contains('is-open')));
  nav.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.origin !== location.origin || link.pathname !== location.pathname || !link.hash) return;
    setMobile(false);
    document.getElementById(link.hash.slice(1))?.focus({ preventScroll: true });
  });
  languages.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || !header.classList.contains('is-open') || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link.hasAttribute('aria-current')) return;

    const destination = new URL(link.href);
    const state = new URLSearchParams({ menu: 'open', scroll: String(nav.scrollTop) });
    if (event.detail === 0) state.set('focus', 'language');
    if (current) state.set('section', current.getAttribute('aria-controls'));
    destination.hash = state.toString();
    location.assign(destination.href);
  });
  document.addEventListener('pointerdown', event => {
    if (!compact.matches && !bar.contains(event.target)) setMobile(false);
  });
  header.addEventListener('keydown', event => {
    if (event.key !== 'Tab' || !header.classList.contains('is-open')) return;
    if (event.shiftKey && event.target === logo) {
      event.preventDefault();
      burger.focus();
    } else if (!event.shiftKey && event.target === burger) {
      event.preventDefault();
      logo.focus();
    }
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setMobile(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (current) {
      current.focus();
      pinned = false;
      select(null);
    } else if (header.classList.contains('is-open')) {
      setMobile(false);
      burger.focus();
    }
  });
  compact.addEventListener('change', () => setMobile(false));
  const state = new URLSearchParams(location.hash.slice(1));
  const restore = state.get('menu') === 'open';
  if (restore) history.replaceState(history.state, '', location.pathname + location.search);
  setMobile(restore && compact.matches);
  if (restore && compact.matches) {
    header.classList.add('is-restoring');
    select(triggers.find(button => button.getAttribute('aria-controls') === state.get('section')) ?? null);
    nav.scrollTop = Number(state.get('scroll')) || 0;
    if (state.get('focus') === 'language') {
      languages.querySelector('[aria-current="page"]')?.focus({ preventScroll: true });
    }
    requestAnimationFrame(() => header.classList.remove('is-restoring'));
  }
}
