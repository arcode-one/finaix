// Leave wheel input inside menus, form controls and other scrollable panels to the browser.
function usesNativeWheel(event) {
  for (const element of event.composedPath()) {
    if (element === document.body || !(element instanceof Element)) break;
    if (element.matches('select, input, textarea') || element.isContentEditable) return true;
    if (element.scrollHeight > element.clientHeight + 1 &&
        /^(auto|scroll)$/.test(getComputedStyle(element).overflowY)) return true;
  }
  return false;
}

export function initWheelScroll() {
  const wheelDistanceScale = 1 / 3;
  const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const root = document.scrollingElement;
  let frame = 0;
  let target = 0;
  let position = 0;
  let lastScrollY = 0;
  let lastTime = 0;

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function advance(time) {
    frame = 0;
    // A history restore, anchor or scrollbar drag takes ownership immediately.
    if (Math.abs(window.scrollY - lastScrollY) > 1) return;
    const elapsed = Math.max(0, time - lastTime);
    lastTime = time;
    position += (target - position) * (1 - Math.exp(-elapsed / 85));
    if (Math.abs(target - position) < 0.75) position = target;
    window.scrollTo({ top: position, behavior: 'instant' });
    lastScrollY = window.scrollY;
    if (position !== target) frame = requestAnimationFrame(advance);
  }

  function onWheel(event) {
    const mode = event.deltaMode;
    if (!event.cancelable || event.defaultPrevented || event.ctrlKey || event.metaKey ||
        event.altKey || event.shiftKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
        /^(hidden|clip)$/.test(getComputedStyle(root).overflowY) || usesNativeWheel(event)) {
      stop();
      return;
    }
    let delta = event.deltaY;
    if (mode === WheelEvent.DOM_DELTA_LINE) delta *= parseFloat(getComputedStyle(document.body).lineHeight) || 16;
    if (mode === WheelEvent.DOM_DELTA_PAGE) delta *= root.clientHeight;

    const current = window.scrollY;
    if (!frame || Math.abs(current - lastScrollY) > 1 || (target - current) * delta < 0) {
      target = position = lastScrollY = current;
      lastTime = performance.now();
    }
    target = Math.max(0, Math.min(root.scrollHeight - root.clientHeight, target + delta * wheelDistanceScale));
    event.preventDefault();
    if (!frame && target !== current) frame = requestAnimationFrame(advance);
  }

  function sync() {
    stop();
    window.removeEventListener('wheel', onWheel);
    if (enabled.matches) window.addEventListener('wheel', onWheel, { passive: false });
  }

  for (const type of ['pointerdown', 'keydown', 'hashchange', 'popstate', 'pagehide', 'resize']) {
    window.addEventListener(type, stop, { capture: true });
  }
  enabled.addEventListener('change', sync);
  sync();
}
