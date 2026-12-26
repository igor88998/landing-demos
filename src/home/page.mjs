import { each, esc } from '../shared/html.mjs';
import { bike, house } from '../shared/illustrations.mjs';

const LIT_PANELS = 13;
const demos = [
    { key: 'solar', art: house(LIT_PANELS), title: 'Сонячні панелі', text: 'Повний лендинг. Калькулятор рахує панелі, графік показує виробіток по місяцях.' },
    { key: 'bike', art: bike, title: 'Ремонт велосипедів', text: 'Прелендинг-квіз на три кроки. Поломку можна вибрати просто на велосипеді.' },
];
const facts = [
    ['Спільні блоки', 'Форма, перевірка полів і базові стилі спільні для обох сторінок. Новий лендинг починається з них.'],
    ['Мови', 'Тексти лежать окремо від розмітки, тож переклад не чіпає код.'],
    ['Заявки', 'Форма перевіряє поля, додає UTM-мітки й готова до підключення CRM.'],
    ['Без бібліотек', 'Чисті HTML, CSS і JavaScript. Сторінка важить близько 100 КБ разом зі шрифтами.'],
];

const demo = ({ key, art, title, text }) => `
<article class="demo demo--${key}">
<div class="demo__copy">
<h2><a href="${key}/uk/index.html">${esc(title)}</a></h2>
<p>${esc(text)}</p>
<p class="demo__links"><span class="demo__open" aria-hidden="true">Відкрити</span><a href="${key}/en/index.html" hreflang="en" lang="en">English version</a></p>
</div>
<div class="demo__art">${art}</div>
</article>`;

export const render = (css) => `<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Демо-лендинги Ігоря Маковійчука</title>
<meta name="description" content="Два демо-лендинги Ігоря Маковійчука, зібрані зі спільних блоків.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="data:,">
<link rel="preload" href="fonts/unbounded.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/golos.woff2" as="font" type="font/woff2" crossorigin>
<style>${css}</style>
</head>
<body>
<header class="top">
<h1>Ігор Маковійчук, <span>демо-лендинги</span></h1>
<p>Компанії вигадані, заявки нікуди не надсилаються.</p>
</header>
<main>
<div class="demos">${each(demos, demo)}</div>
<section class="facts">
<h2>Як вони зроблені</h2>
<dl>${each(facts, ([name, text]) => `<div><dt>${esc(name)}</dt><dd>${esc(text)}</dd></div>`)}</dl>
</section>
</main>
<footer class="foot"><a href="https://www.linkedin.com/in/igor-makoviichuk/">LinkedIn</a></footer>
</body>
</html>
`;
