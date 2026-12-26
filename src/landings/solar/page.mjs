import { contactFields, faq, footer, leadForm, steps } from '../../shared/blocks.mjs';
import { each, esc } from '../../shared/html.mjs';
import { house } from '../../shared/illustrations.mjs';

export const meta = { themeColor: '#0b1b2b', fonts: ['unbounded', 'golos'] };

const calculator = ({ calculator: text, cta }) => `
<div class="calc">
<label for="usage">${esc(text.label)}</label>
<output class="calc__usage" for="usage"><b data-out="usage">300</b> ${esc(text.unit)}</output>
<input id="usage" type="range" name="usage" min="100" max="1000" step="50" value="300" form="lead">
<dl>${each(text.results, ([key, name, unit]) => `<div><dt>${esc(name)}</dt><dd><b data-out="${key}">–</b> ${esc(unit)}</dd></div>`)}</dl>
<a class="button" href="#form">${esc(cta)}</a>
<p class="calc__note">${esc(text.note)}</p>
</div>`;

const year = (text) => `
<section class="year"><div class="wrap section">
<div class="split"><h2>${esc(text.title)}</h2><div>
<p class="year__text">${esc(text.text)}</p>
<dl class="year__facts">${each(['best', 'worst'], (key) => `<div><dt>${esc(text[key])}</dt><dd><b data-out="${key}">–</b> ${esc(text.unit)}</dd></div>`)}</dl>
</div></div>
<div class="chart" data-chart aria-hidden="true">
<ol>${each(text.months, (month) => `<li><i></i><span>${esc(month)}</span></li>`)}</ol>
</div>
<p class="legend"><span class="legend__bar">${esc(text.production)}</span><span class="legend__line">${esc(text.usage)}</span></p>
<p class="year__note">${esc(text.note)}</p>
</div></section>`;

export const render = (text) => `
<header class="hero">
<div class="sun" aria-hidden="true"></div>
<svg class="hills" viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true"><path fill="#a9cf9f" d="M0 130C260 20 470 60 720 120s470 60 720-50v230H0z"/><path fill="#5fa27a" d="M0 210c300-70 560-60 820-20s420 30 620-20v130H0z"/></svg>
<div class="wrap hero__grid">
<div class="hero__copy">
<p class="brand">${esc(text.brand)}</p>
<h1>${esc(text.heading)}</h1>
<p class="lead">${esc(text.lead)}</p>
</div>
<div class="hero__scene">${house()}</div>
${calculator(text)}
</div>
</header>
<main>
${year(text.year)}
${steps(text.steps)}
<section class="wrap split included">
<h2>${esc(text.included.title)}</h2>
<ul>${each(text.included.items, ([name, description]) => `<li><h3>${esc(name)}</h3><p>${esc(description)}</p></li>`)}</ul>
</section>
${faq(text.faq)}
<section class="order" id="form">
<div><h2>${esc(text.form.title)}</h2><p>${esc(text.form.intro)}</p></div>
<div class="order__card">${leadForm({ id: 'lead', form: text.form, body: contactFields(text.form) })}</div>
</section>
</main>
${footer(text.footer)}`;
