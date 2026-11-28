# FinAix

Статическая вёрстка полного сайта. Eleventy собирает HTML из шаблонов Nunjucks и текстов EN/RU. Dart Sass компилирует SCSS. Браузер загружает JavaScript как ES-модули.

## Запуск

Из папки website на Node.js 22 или новее:

```sh
npm ci
npm run dev
```

Локальный адрес появится в терминале. Английская главная открывается по пути `/`, русская по `/ru/`. При сохранении шаблона, перевода или SCSS результат обновляется автоматически.

`npm run build` заново создаёт `dist/` с HTML, сжатым CSS, скриптами и ресурсами. Для размещения статики в корне домена достаточно содержимого этой папки. Все правки вноси в `src/`.

## Где что лежит

| Папка в src | Содержимое |
| --- | --- |
| pages/ | Один шаблон на страницу и пути обеих языковых версий |
| templates/layouts/ | Общая HTML-оболочка |
| templates/blocks/ | Переиспользуемая разметка блоков |
| data/locales/en/, data/locales/ru/ | Отдельный JSON на страницу, общие подписи в common.json |
| scss/base/ | Сброс стилей, шрифты, переменные, глобальные правила |
| scss/blocks/ | SCSS отдельных блоков, включая их медиазапросы |
| js/blocks/, js/utils/ | Поведение блоков и общие функции |
| fonts/, icons/, images/ | Локальные шрифты с лицензией, иконки, изображения |

## Новый блок

Для блока `hero` положи HTML в `templates/blocks/hero.njk` и подключи его на странице через `{% include "blocks/hero.njk" %}`. Создай `scss/blocks/_hero.scss` и добавь `@use 'blocks/hero';` в `scss/index.scss`.

Если блоку нужен JS, экспортируй функцию `initHero` из `js/blocks/hero.js`. В `js/index.js` подключи её только для экземпляров блока:

```js
import { initHero } from './blocks/hero.js';

document.querySelectorAll('[data-hero]').forEach(initHero);
```

## Новая страница

Например, для страницы «О нас» создай `pages/about.njk`:

```njk
---
pageKey: about
routes:
  en: /about/
  ru: /ru/about/
---
<h1>{{ t.about.title }}</h1>
```

В `data/locales/en/about.json` и `data/locales/ru/about.json` задай поле `title` для каждого языка. Обе версии, заголовок вкладки и ссылки переключателя соберутся автоматически. Русский путь при необходимости можно поменять независимо от английского.
