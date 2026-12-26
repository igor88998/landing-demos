import { contactFields, footer, leadForm } from '../../shared/blocks.mjs';
import { each, esc } from '../../shared/html.mjs';
import { bike } from '../../shared/illustrations.mjs';

export const meta = { themeColor: '#14211d', fonts: ['sofia-sans-xc', 'sofia-sans'] };

const icon = (path) => `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${path}"/></svg>`;
const ICONS = {
    wheel: icon('M16 4a12 12 0 1 0 0 24 12 12 0 0 0 0-24M16 4v24M4 16h24M7.500 7.500l17 17M24.500 7.500l-17 17'),
    brakes: icon('M5 9h14a6 6 0 0 1 0 12h-3M5 9v5M12 15l13-2'),
    drivetrain: icon('M10 10a6 6 0 1 0 0 12 6 6 0 0 0 0-12M25 13a3 3 0 1 0 0 6 3 3 0 0 0 0-6M10 10l15 3M10 22l15-3'),
    unknown: icon('M11 12a5 5 0 1 1 7 4.500c-1.500.700-2 1.500-2 3.500M16 25v.100'),
};

const choices = (question) => `
<fieldset class="step" data-step>
<legend tabindex="-1">${esc(question.title)}</legend>
<div class="choices">${each(question.options, ([value, label]) => `<label><input type="radio" name="${question.name}" value="${value}" required><span>${ICONS[value] ?? ''}${esc(label)}</span></label>`)}</div>
</fieldset>`;

export const render = (text) => `
<main class="quiz wrap">
<div class="quiz__intro">
<p class="brand">${esc(text.brand)}</p>
<h1>${esc(text.heading)}</h1>
<p>${esc(text.lead)}</p>
</div>
<div class="quiz__card">
${leadForm({
    form: text.form,
    body: `
<p class="progress" data-progress data-label="${esc(text.progress)}" aria-live="polite" hidden></p>
<div class="bar" aria-hidden="true"><i></i></div>
${each(text.questions, choices)}
<fieldset class="step" data-step><legend tabindex="-1">${esc(text.form.title)}</legend>${contactFields(text.form)}</fieldset>
<button class="back" type="button" data-back hidden>${esc(text.back)}</button>`,
})}
</div>
${bike}
<p class="tooltip" data-tooltip data-pick="${esc(text.tooltip.pick)}" data-picked="${esc(text.tooltip.picked)}" aria-hidden="true" hidden><b></b><span></span></p>
</main>
${footer(text.footer)}`;
