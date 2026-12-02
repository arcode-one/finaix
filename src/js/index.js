import { initHeader } from './blocks/header.js';
import { initHero } from './blocks/hero.js';
import { initScrollParallax } from './blocks/photo-parallax.js';
import { initWheelScroll } from './wheel-scroll.js';
import { initHomeMotion } from './blocks/home-motion.js';
import { playHomeSplash } from './blocks/home-splash.js';
import { initStrengths } from './blocks/strengths.js';
import { initQuoteFill } from './blocks/quote-fill.js';

document.querySelectorAll('[data-header]').forEach(initHeader);

initScrollParallax();
initWheelScroll();
document.querySelectorAll('.strengths').forEach(initStrengths);
document.querySelectorAll('.statement blockquote').forEach(initQuoteFill);

function revealPage() {
  document.querySelectorAll('[data-hero]').forEach(initHero);
  initHomeMotion();
}

const splash = document.querySelector('[data-home-splash]');
if (splash) playHomeSplash(splash, revealPage);
else revealPage();
