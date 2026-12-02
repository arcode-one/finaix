export default {
  layout: 'layouts/base.njk',
  pagination: { data: 'languages', size: 1, alias: 'lang', addAllPagesToCollections: true },
  eleventyComputed: {
    permalink: ({ routes, lang }) => routes[lang],
    t: ({ locales, lang }) => locales[lang],
  },
};
