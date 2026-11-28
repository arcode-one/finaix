import { initHeader } from './blocks/header.js';
import { initHero } from './blocks/hero.js';
import { initDirections } from './blocks/directions.js';

document.querySelectorAll('[data-header]').forEach(initHeader);
document.querySelectorAll('[data-hero]').forEach(initHero);

document.querySelectorAll('.directions').forEach(initDirections);
