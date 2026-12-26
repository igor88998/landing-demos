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
