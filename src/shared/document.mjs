import { each, esc } from './html.mjs';

const LANGUAGE_NAMES = { uk: 'Українська', en: 'English' };

export function document({ name, locale, locales, text, meta, css, body }) {
    const others = locales.filter((item) => item !== locale);
    return `<!DOCTYPE html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(text.title)}</title>
<meta name="description" content="${esc(text.description)}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="${meta.themeColor}">
<link rel="icon" href="data:,">
${each(meta.fonts, (font) => `<link rel="preload" href="../../fonts/${font}.woff2" as="font" type="font/woff2" crossorigin>\n`)}<style>${css}</style>
<script src="../app.js" defer blocking="render"></script>
</head>
<body data-landing="${name}">
<div class="demo-bar"><p>${esc(text.demoNote)}</p><nav aria-label="${esc(text.languageLabel)}"><a href="../../index.html" lang="uk">${esc(text.homeLabel)}</a>${each(others, (item) => `<a href="../${item}/index.html" lang="${item}" hreflang="${item}" data-language-link>${LANGUAGE_NAMES[item]}</a>`)}</nav></div>
${body}
</body>
</html>
`;
}
