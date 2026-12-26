// Перемикання мови зберігає UTM-мітки й відповіді. Ім'я і телефон в адресу не потрапляють.
(() => {
    const params = new URLSearchParams(location.search);
    const answers = [...document.querySelectorAll('[data-lead-form]')]
        .flatMap((form) => [...form.elements])
        .filter((input) => ['radio', 'range'].includes(input.type));

    answers.filter((input) => params.has(input.name)).forEach((input) => {
        const value = params.get(input.name);
        if (input.type === 'radio') input.checked = input.value === value;
        else input.value = value;
    });

    document.querySelectorAll('[data-language-link]').forEach((link) => link.addEventListener('click', () => {
        answers.filter((input) => input.type === 'range' || input.checked).forEach((input) => params.set(input.name, input.value));
        link.search = params;
    }));
})();
// Спільна форма: перевірка полів, UTM-мітки, подія для пікселя, відправка в CRM.
(() => {
    const TIMEOUT_MS = 10000;
    const TRACKING_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'];

    // Сюди підключається піксель або трекер: GTM читає dataLayer.
    const track = (event, details = {}) => (window.dataLayer = window.dataLayer || []).push({ event, ...details });

    const validators = {
        name: (value) => value.trim().length >= 2,
        phone: (value) => /^\+?[\d\s().-]+$/.test(value.trim()) && /^\d{9,15}$/.test(value.replace(/\D/g, '')),
    };

    const checkField = (input) => {
        const valid = validators[input.name](input.value);
        const note = document.getElementById(`${input.name}-note`);
        input.setAttribute('aria-invalid', String(!valid));
        note.textContent = valid ? note.dataset.hint : note.dataset.error;
        return valid;
    };

    const buildLead = (form) => {
        const { website, ...fields } = Object.fromEntries(new FormData(form));
        const params = new URLSearchParams(location.search);
        const tracking = Object.fromEntries(TRACKING_KEYS.filter((key) => params.has(key)).map((key) => [key, params.get(key)]));
        return {
            ...fields,
            phone: fields.phone.replace(/[^\d+]/g, ''),
            landing: document.body.dataset.landing,
            locale: document.documentElement.lang,
            ...tracking,
        };
    };

    const send = async (endpoint, lead) => {
        if (!endpoint) return; // демо-режим
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(lead),
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (!response.ok) throw new Error(`CRM: ${response.status}`);
    };

    const showSuccess = (form, lead) => {
        const success = form.parentElement.querySelector('[data-success]');
        success.querySelector('[data-payload]').textContent = JSON.stringify(lead, null, 2);
        form.hidden = true;
        success.hidden = false;
        success.focus();
    };

    const setUp = (form) => {
        const inputs = Object.keys(validators).map((name) => form.elements[name]);
        const button = form.querySelector('[type="submit"]');
        const error = form.querySelector('[data-form-error]');
        const label = button.textContent;

        inputs.forEach((input) => {
            input.addEventListener('blur', () => input.value && checkField(input));
            input.addEventListener('input', () => input.getAttribute('aria-invalid') === 'true' && checkField(input));
        });

        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            const invalid = inputs.filter((input) => !checkField(input));
            if (invalid.length) return invalid[0].focus();
            if (form.elements.website.value) return; // пастка для ботів

            error.textContent = '';
            button.disabled = true;
            button.textContent = button.dataset.busy;
            const lead = buildLead(form);
            try {
                await send(form.dataset.endpoint, lead);
                track('lead', { landing: lead.landing });
                showSuccess(form, lead);
            } catch (reason) {
                console.error(reason);
                error.textContent = error.dataset.formError;
            } finally {
                button.disabled = false;
                button.textContent = label;
            }
        });
    };

    document.querySelectorAll('[data-lead-form]').forEach(setUp);
})();
// Калькулятор: скільки панелей потрібно, щоб за рік покрити вказане споживання.
(() => {
    const KWH_PER_KW_YEAR = 1150; // орієнтовний виробіток 1 кВт панелей за рік
    const PANEL_KW = 0.45;
    const PANEL_AREA_M2 = 2;
    const MONTH_SHARES = [0.03, 0.05, 0.09, 0.11, 0.13, 0.13, 0.135, 0.125, 0.095, 0.06, 0.027, 0.018]; // у сумі 1
    const CHART_HEADROOM = 1.05;

    const range = document.querySelector('#usage');
    const chart = document.querySelector('[data-chart]');
    const months = chart.querySelectorAll('li');
    const panels = document.querySelectorAll('.panel');
    const outputs = document.querySelectorAll('[data-out]');
    const format = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 1 });

    const calculate = (usage) => {
        const count = Math.ceil((usage * 12) / KWH_PER_KW_YEAR / PANEL_KW);
        const power = count * PANEL_KW;
        const production = MONTH_SHARES.map((share) => Math.round(share * power * KWH_PER_KW_YEAR));
        return {
            usage, count, power, production,
            area: count * PANEL_AREA_M2,
            best: Math.max(...production),
            worst: Math.min(...production),
        };
    };

    const update = () => {
        const result = calculate(Number(range.value));
        const position = (range.value - range.min) / (range.max - range.min);
        // Середнє між власним і найбільшим максимумом: графік росте зі споживанням, але не буває порожнім.
        const scale = Math.sqrt(result.best * calculate(Number(range.max)).best) * CHART_HEADROOM;

        outputs.forEach((node) => { node.textContent = format.format(result[node.dataset.out]); });
        panels.forEach((panel, index) => panel.classList.toggle('panel--on', index < result.count));
        months.forEach((month, index) => month.style.setProperty('--value', result.production[index] / scale));
        chart.style.setProperty('--usage', result.usage / scale);
        range.style.setProperty('--fill', `${position * 100}%`);
        document.querySelector('.hero').style.setProperty('--sun', position);
    };
    range.addEventListener('input', update);
    update();
})();
