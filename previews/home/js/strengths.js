const section = document.querySelector('.strengths');
const stage = section.querySelector('.strengths__stage');
const items = [...stage.querySelectorAll('.strengths__item')];
const photos = items.map(item => item.querySelector('.strengths__image'));
const controls = stage.querySelector('.strengths__steps');
const buttons = [...controls.querySelectorAll('button')];
const desktop = matchMedia('(min-width: 900px) and (min-height: 540px) and (prefers-reduced-motion: no-preference)');
let current = -1;
let frame = 0;

function select(index) {
  if (index === current) return;
  current = index;
  items.forEach((item, i) => {
    item.classList.toggle('is-current', i === index);
    item.inert = i !== index;
    if (i === index) buttons[i].setAttribute('aria-current', 'step');
    else buttons[i].removeAttribute('aria-current');
  });
}

function render() {
  frame = 0;
  if (!section.hasAttribute('data-pinned')) return;
  const travel = section.offsetHeight - stage.offsetHeight;
  const progress = Math.max(0, Math.min(1, -section.getBoundingClientRect().top / travel));
  const position = progress * (items.length - 1);
  // Each incoming photograph dissolves over the fully opaque previous one.
  for (let i = 1; i < photos.length; i++) {
    const mix = Math.max(0, Math.min(1, position - (i - 1)));
    photos[i].style.setProperty('--mix', mix * mix * (3 - 2 * mix));
  }
  select(Math.round(position));
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(render);
}

function configure() {
  section.toggleAttribute('data-pinned', desktop.matches);
  controls.hidden = !desktop.matches;
  // Fall back to ordinary flow when enlarged text no longer fits the sticky stage.
  const fits = desktop.matches && items.every(item => item.querySelector('.strengths__panel').offsetHeight + 48 <= stage.offsetHeight);
  section.toggleAttribute('data-pinned', fits);
  controls.hidden = !fits;
  if (fits) {
    for (const photo of photos) photo.loading = 'eager';
    render();
  } else {
    current = -1;
    items.forEach((item, i) => {
      item.inert = false;
      item.classList.remove('is-current');
      buttons[i].removeAttribute('aria-current');
    });
  }
}

section.style.setProperty('--steps', items.length);
buttons.forEach((button, i) => button.addEventListener('click', () => {
  const top = window.scrollY + section.getBoundingClientRect().top;
  const travel = section.offsetHeight - stage.offsetHeight;
  window.scrollTo({ top: top + travel * i / (items.length - 1), behavior: 'smooth' });
}));
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', configure);
desktop.addEventListener('change', configure);
window.addEventListener('pageshow', configure);
document.fonts.ready.then(configure);
configure();
