// Готові блоки: новий лендинг складається з них і власного page.mjs.
import { each, esc } from './html.mjs';

const field = ({ name, label, hint, error, ...attributes }) => `
<div class="field">
<label for="${name}">${esc(label)}</label>
<input id="${name}" name="${name}" required aria-describedby="${name}-note" ${Object.entries(attributes).map(([key, value]) => `${key}="${esc(value)}"`).join(' ')}>
<p class="field__note" id="${name}-note" data-hint="${esc(hint ?? '')}" data-error="${esc(error)}">${esc(hint ?? '')}</p>
</div>`;

export const contactFields = (form) => `
${each([
    { name: 'name', type: 'text', autocomplete: 'name', maxlength: 60, ...form.name },
    { name: 'phone', type: 'tel', autocomplete: 'tel', inputmode: 'tel', maxlength: 24, ...form.phone },
], field)}
<div class="trap" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
<button class="button" type="submit" data-busy="${esc(form.busy)}">${esc(form.submit)}</button>
<p class="form-error" role="alert" data-form-error="${esc(form.error)}"></p>`;

// endpoint порожній: демо-режим, дані нікуди не надсилаються.
export const leadForm = ({ id = 'form', form, body, endpoint = '' }) => `
<form class="lead-form" id="${esc(id)}" data-lead-form data-endpoint="${esc(endpoint)}" novalidate>${body}</form>
<div class="success" data-success tabindex="-1" hidden>
<h3>${esc(form.successTitle)}</h3>
<p>${esc(form.successText)}</p>
<pre data-payload></pre>
</div>`;

export const steps = ({ title, items }) => `
<section class="section wrap">
<h2>${esc(title)}</h2>
<ol class="steps">${each(items, ([name, description]) => `<li><h3>${esc(name)}</h3><p>${esc(description)}</p></li>`)}</ol>
</section>`;

export const faq = ({ title, items }) => `
<section class="section wrap split">
<h2>${esc(title)}</h2>
<div class="faq">${each(items, ([question, answer]) => `<details><summary>${esc(question)}</summary><p>${esc(answer)}</p></details>`)}</div>
</section>`;

export const footer = (text) => `<footer class="footer wrap"><p>${esc(text)}</p></footer>`;
