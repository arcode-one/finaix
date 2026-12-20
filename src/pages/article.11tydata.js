const articlePath = ({ postSlug }) => `/ru/blog/${postSlug}/`;

export default {
  pageKey: 'blog',
  lang: 'ru',
  pagination: {
    data: 'locales.ru.posts',
    alias: 'postSlug',
    before: (keys, { locales }) => keys.filter(key => locales.ru.posts[key].sections?.length),
  },
  eleventyComputed: {
    permalink: articlePath,
    routes: data => ({ ru: articlePath(data) }),
  },
};
