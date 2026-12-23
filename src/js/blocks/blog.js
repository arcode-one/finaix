function disclosure(button, panel) {
  function show(open) {
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  }
  button.addEventListener('click', () => show(panel.hidden));
  function onKeydown(event) {
    if (event.key === 'Escape' && !button.hidden && !button.disabled && !panel.hidden) {
      show(false);
      button.focus();
    }
  }
  panel.addEventListener('keydown', onKeydown);
  button.addEventListener('keydown', onKeydown);
  return show;
}

export function initContents(nav) {
  const button = nav.querySelector('button');
  const list = nav.querySelector('ul');
  const show = disclosure(button, list);
  const mobile = matchMedia('(max-width: 959px)');
  const sync = () => {
    button.disabled = !mobile.matches;
    show(!mobile.matches);
  };
  mobile.addEventListener('change', sync);
  sync();
  list.addEventListener('click', event => {
    if (mobile.matches && event.target.closest('a')) show(false);
  });
}

export function initResources(section) {
  const list = section.querySelector('ul');
  const total = list.children.length;
  if (total < 2) return;

  const controls = section.querySelector('.story-resources__controls');
  const [previous, next] = controls.querySelectorAll('button');
  let step;
  let currentIndex = 0;
  let gesture;

  function sync() {
    if (controls.hidden) return;
    const atStart = list.scrollLeft <= 1;
    const atEnd = list.scrollLeft >= list.scrollWidth - list.clientWidth - 1;
    previous.setAttribute('aria-disabled', String(atStart));
    next.setAttribute('aria-disabled', String(atEnd));

    // Keep the last direction highlighted until a new item enters or we reach an edge.
    const index = Math.round(list.scrollLeft / step);
    if (atStart || atEnd || index !== currentIndex) {
      const backwards = atEnd || (!atStart && index < currentIndex);
      previous.classList.toggle('is-active', backwards);
      next.classList.toggle('is-active', !backwards);
      currentIndex = index;
    }
  }

  list.addEventListener('pointerdown', event => {
    // Let the browser handle touch swipes, momentum and snapping. Only drag manually with a mouse.
    if (event.pointerType !== 'mouse' || controls.hidden || !event.isPrimary || event.button !== 0) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, start: list.scrollLeft, dragging: false };
  });
  list.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = gesture.x - event.clientX;
    if (!gesture.dragging) {
      if (Math.abs(dx) < 6 || Math.abs(dx) <= Math.abs(gesture.y - event.clientY)) return;
      // Capture only a horizontal drag so a tap still activates the original link.
      gesture.dragging = true;
      list.setPointerCapture(event.pointerId);
      list.classList.add('is-dragging');
    }
    list.scrollLeft = gesture.start + dx;
  });

  function finish(event) {
    if (gesture?.id !== event.pointerId) return;
    const { dragging, start, x } = gesture;
    gesture = null;
    if (!dragging) return;
    const dx = x - event.clientX;
    const distance = event.type === 'pointerup' && Math.abs(dx) >= Math.min(42, step * .12)
      ? Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / step)) : 0;
    list.classList.remove('is-dragging');
    list.scrollTo({ left: (Math.round(start / step) + distance) * step });
  }
  list.addEventListener('pointerup', finish);
  list.addEventListener('pointercancel', finish);
  list.addEventListener('lostpointercapture', event => {
    if (event.target === list) finish(event);
  });
  list.addEventListener('pointerleave', event => {
    if (!gesture?.dragging) finish(event);
  });

  function measure() {
    const visible = Number(getComputedStyle(list).getPropertyValue('--per-view'));
    controls.hidden = total <= visible;
    if (controls.hidden) return;
    step = (list.scrollWidth - list.clientWidth) / (total - visible);
    sync();
  }

  previous.addEventListener('click', () => list.scrollBy({ left: -step }));
  next.addEventListener('click', () => list.scrollBy({ left: step }));
  list.addEventListener('scroll', sync);
  new ResizeObserver(measure).observe(list);
  measure();
}

export function initJournal(section) {
  const button = section.querySelector('.journal-list__toggle');
  const topics = section.querySelector('[role="group"]');
  const title = section.querySelector('h2');
  const grid = section.querySelector('[data-featured]');
  const mobile = matchMedia('(max-width: 767px)');
  const show = disclosure(button, topics);
  const filters = [...topics.querySelectorAll('[data-filter]')];
  let active = filters[0];

  function sync() {
    button.hidden = !mobile.matches;
    show(!mobile.matches);
    title.textContent = (mobile.matches ? active : filters[0]).textContent;
  }

  for (const filter of filters) {
    filter.addEventListener('click', () => {
      active = filter;
      const topic = filter.dataset.filter;
      for (const option of filters) option.setAttribute('aria-pressed', String(option === filter));
      for (const card of grid.children) {
        card.hidden = topic ? card.dataset.topic !== topic : card.id === grid.dataset.featured;
      }
      sync();
      if (mobile.matches) button.focus({ preventScroll: true });
    });
  }
  document.addEventListener('click', event => {
    if (!button.hidden && !button.contains(event.target) && !topics.contains(event.target)) show(false);
  });
  mobile.addEventListener('change', sync);
  sync();
}
