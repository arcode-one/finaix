import shared from '../../../src/pages/pages.11tydata.js';
import copy from '../copy.json' with { type: 'json' };

export default { ...shared, layout: false, eleventyComputed: {
  ...shared.eleventyComputed,
  blocks: ({ lang }) => copy[lang],
} };
