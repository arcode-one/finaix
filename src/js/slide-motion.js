// Tracks share a slide index and a percentage offset, even when their widths differ.
export function createSlideMotion({ surface, tracks, reduced, onSelect, onGestureChange, swipeThreshold = 45, duration = 500 }) {
  const layers = tracks.map(track => [...track.children]);
  const count = layers[0].length;
  let active = 0;
  let neighbor = null;
  let side;
  let offset = 0;
  let gesture = null;
  let animations = [];
  let queued = null;

  function setNeighbor(next, direction) {
    if (neighbor === next && side === direction) return;
    for (const slides of layers) {
      if (neighbor !== null) slides[neighbor].removeAttribute('data-side');
      if (next !== null) slides[next].dataset.side = direction > 0 ? 'right' : 'left';
    }
    neighbor = next;
    side = direction;
  }

  function settle() {
    for (const slides of layers) {
      slides.forEach((slide, i) => slide.classList.toggle('is-active', i === active));
    }
    setNeighbor(null);
    tracks.forEach(track => track.style.removeProperty('transform'));
    for (const animation of animations) {
      animation.onfinish = null;
      animation.cancel();
    }
    animations = [];
    offset = 0;
    if (queued) {
      const { index, direction } = queued;
      queued = null;
      goTo(index, direction);
    }
  }

  function goTo(index, direction = Math.sign(index - active)) {
    if (animations.length) {
      queued = index === active ? null : { index, direction };
      return;
    }
    const end = index === active ? 0 : -100 * direction;
    if (end) setNeighbor(index, direction);
    active = index;
    onSelect(index);
    if (reduced.matches || end === offset) {
      settle();
      return;
    }
    animations = tracks.map(track => track.animate([
      { transform: `translateX(${offset}%)` },
      { transform: `translateX(${end}%)` },
    ], {
      duration: Math.max(140, Math.abs(end - offset) / 100 * duration),
      easing: offset ? 'cubic-bezier(.16,.65,.3,1)' : 'ease-in-out',
      fill: 'both',
    }));
    animations[0].onfinish = settle;
  }

  function step(direction) {
    const from = queued?.index ?? active;
    const index = (from + direction + count) % count;
    goTo(index, direction);
    return index;
  }

  surface.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('a, button')) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, width: tracks[0].clientWidth };
    surface.setPointerCapture(event.pointerId);
    onGestureChange();
  });
  surface.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId || animations.length || reduced.matches) return;
    const dx = event.clientX - gesture.x;
    if (!offset && Math.abs(dx) <= Math.max(4, Math.abs(event.clientY - gesture.y))) return;
    offset = Math.max(-100, Math.min(100, dx / gesture.width * 100));
    const direction = dx < 0 ? 1 : -1;
    setNeighbor((active + direction + count) % count, direction);
    tracks.forEach(track => { track.style.transform = `translateX(${offset}%)`; });
  });
  surface.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    gesture = null;
    if (Math.abs(dx) >= swipeThreshold && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
    else if (offset && !animations.length) goTo(active);
    onGestureChange();
  });
  surface.addEventListener('lostpointercapture', event => {
    if (gesture?.id !== event.pointerId) return;
    gesture = null;
    if (offset && !animations.length) goTo(active);
    onGestureChange();
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) settle();
  });
  settle();
  return { goTo, step, get dragging() { return gesture !== null; } };
}
