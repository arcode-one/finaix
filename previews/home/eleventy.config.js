// Run from website: node node_modules/@11ty/eleventy/cmd.cjs --config=previews/home/eleventy.config.js --serve --port=8182
import { mkdir, writeFile } from 'node:fs/promises';
import * as sass from 'sass';

export default function (config) {
  const preview = 'previews/home';
  const output = 'node_modules/.cache/finaix-home-preview';
  config.setNunjucksEnvironmentOptions({ autoescape: true, throwOnUndefined: true });
  for (const folder of ['js', 'icons', 'fonts', 'images']) {
    config.addPassthroughCopy({ [`src/${folder}`]: folder });
  }
  config.addPassthroughCopy({ [`${preview}/images`]: 'preview/images', [`${preview}/js`]: 'preview/js' });
  config.addWatchTarget('src/scss');
  config.addWatchTarget(`${preview}/scss`);
  config.addWatchTarget(`${preview}/blocks`);
  config.on('eleventy.before', async () => {
    await mkdir(`${output}/css`, { recursive: true });
    for (const [name, entry] of [['index', 'src/scss/index.scss'], ['preview', `${preview}/scss/index.scss`]]) {
      await writeFile(`${output}/css/${name}.css`, sass.compile(entry).css);
    }
  });
  return {
    dir: { input: `${preview}/pages`, includes: '../../../src/templates', data: '../../../src/data', output },
    templateFormats: ['njk'],
  };
}
