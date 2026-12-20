// Keep short words with the next word. A lookbehind also handles chains like "и в".
const keepWithNext = {
  ru: /(?<![^\s«„“"(\[])(?:в|во|к|ко|у|с|со|о|об|обо|от|ото|из|изо|за|на|по|до|не|ни|без|безо|под|подо|при|над|надо|для|про|через|между|перед|передо|после|из-за|из-под|около|возле|ради|кроме|среди|вместо|против|вокруг|вдоль|и|а|но|да|или|либо|как|что|чтобы|если|когда|хотя|пока|чем|чтоб|я|будто|зато|однако|поскольку|вне|сверх|помимо|внутри|ведь|сквозь|меж|ибо|вопреки|благодаря|согласно|путём|включая|также|несмотря|потому|причём|причем|дабы|словно|притом|ввиду|вследствие|насчёт|вслед|посредством|насчет)[ \n]+(?=\S)/giu,
  en: /(?<![^\s“"(\[])(?:a|an|the|of|to|in|on|by|at|as|and|or|but|nor|for|from|with|if|so|yet|than|into|over|via|per|out|off|up|that|when|about|after|before|under|between|through|without)[ \n]+(?=\S)/giu,
};

function formatCopy(value, lang) {
  if (typeof value === 'string') {
    const text = value
      .replace(/(\d) (?=\d{3}(?!\d)|€|евро(?!\p{L}))/gu, '$1\u00a0')
      // Allow a discretionary break inside the long compound in narrow service cards.
      .replace(/высоко(?=квалифицирован)/gi, '$&\u00ad');
    return keepWithNext[lang]
      ? text.replace(keepWithNext[lang], word => word.trimEnd() + '\u00a0')
      : text;
  }
  if (Array.isArray(value)) return value.map(item => formatCopy(item, lang));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, formatCopy(item, lang)]));
  }
  return value;
}

export default {
  layout: 'layouts/base.njk',
  pagination: { data: 'languages', size: 1, alias: 'lang', addAllPagesToCollections: true },
  eleventyComputed: {
    permalink: ({ routes, lang }) => routes[lang],
    t: ({ locales, lang }) => formatCopy(locales[lang], lang),
  },
};
