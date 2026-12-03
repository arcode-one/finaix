import { mkdir, rm, writeFile } from 'node:fs/promises';
import * as sass from 'sass';
import { EleventyHtmlBasePlugin } from '@11ty/eleventy';

export default function (config) {
  config.addPlugin(EleventyHtmlBasePlugin);
  config.addFilter('hasPage', (path, pages) => pages.some(page => page.url === path));
  config.addFilter('splashPages', (pages, lang) => {
    const sections = ['home', 'about', 'residency', 'business', 'france', 'blog', 'contacts'];
    const extra = pages
      .filter(page => page.data.lang === lang && page.data.pageKey)
      .sort((a, b) => a.url.localeCompare(b.url))
      .map(page => page.data.pageKey)
      .filter(key => !sections.includes(key));
    // Keep the planned sections and include new localized pages in the same rotation.
    sections.splice(3, 0, ...new Set(extra));
    return sections;
  });
  config.setNunjucksEnvironmentOptions({ autoescape: true, throwOnUndefined: true });
  config.addWatchTarget('src/scss/');

  config.on('eleventy.before', async ({ runMode, directories }) => {
    const result = sass.compile('src/scss/index.scss', {
      style: runMode === 'build' ? 'compressed' : 'expanded',
    });
    const cssDir = `${directories.output}/css`;
    if (runMode === 'build') {
      // Only the generated output of this project is disposable.
      await rm(new URL('./dist/', import.meta.url), { recursive: true, force: true });
    }
    await mkdir(cssDir, { recursive: true });
    await writeFile(`${cssDir}/index.css`, result.css);
  });

  for (const dir of ['js', 'fonts', 'icons', 'images']) {
    config.addPassthroughCopy(`src/${dir}`, { dot: false });
  }

  return {
    dir: { input: 'src', includes: 'templates', data: 'data', output: 'dist' },
    templateFormats: ['njk'],
  };
}
