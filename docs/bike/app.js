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
// Квіз: одне питання на екран. Без JavaScript лишається звичайна форма з усіма питаннями.
(() => {
    const form = document.querySelector('[data-lead-form]');
    const steps = [...form.querySelectorAll('[data-step]')];
    const progress = form.querySelector('[data-progress]');
    const back = form.querySelector('[data-back]');
    const parts = [...document.querySelectorAll('[data-part]')];
    const tooltip = document.querySelector('[data-tooltip]');
    let current = 0;

    const show = (index, moving = true) => {
        current = index;
        form.classList.toggle('is-moving', moving);
        steps.forEach((step, position) => { step.hidden = position !== index; });
        progress.textContent = progress.dataset.label.replace('{n}', index + 1).replace('{total}', steps.length);
        back.hidden = index === 0;
        form.style.setProperty('--progress', (index + 1) / steps.length);
        document.querySelector('.bike').style.setProperty('--turns', index + 1);
        if (moving) steps[index].querySelector('legend').focus();
    };

    const highlight = (part) => parts.forEach((node) => node.classList.toggle('is-active', node.dataset.part === part));
    const choose = (input) => {
        input.checked = true;
        if (input.name === 'part') highlight(input.value);
    };

    // Клік або Enter веде далі; стрілки на клавіатурі лише перемикають варіант.
    form.addEventListener('change', (event) => event.target.type === 'radio' && choose(event.target));
    form.addEventListener('click', (event) => {
        if (event.target.type === 'radio' && event.detail > 0) show(current + 1);
    });
    form.addEventListener('keydown', (event) => {
        if (event.target.type !== 'radio' || event.key !== 'Enter') return;
        event.preventDefault();
        choose(event.target);
        show(current + 1);
    });
    const optionFor = (node) => form.querySelector(`[name="part"][value="${node.dataset.part}"]`);
    const describe = (node, { clientX, clientY }) => {
        const option = optionFor(node);
        const [name, hint] = tooltip.children;
        name.textContent = option.closest('label').textContent;
        hint.textContent = option.checked ? tooltip.dataset.picked : tooltip.dataset.pick;
        tooltip.style.setProperty('--x', `${clientX}px`);
        tooltip.style.setProperty('--y', `${clientY}px`);
        tooltip.hidden = form.hidden;
    };
    parts.forEach((node) => {
        node.addEventListener('click', (event) => {
            if (form.hidden) return;
            choose(optionFor(node));
            if (current === 0) show(1);
            if (!tooltip.hidden) describe(node, event);
        });
        // На дотик підказки немає: там деталь одразу обирається.
        node.addEventListener('pointermove', (event) => event.pointerType === 'mouse' && describe(node, event));
        node.addEventListener('pointerleave', () => { tooltip.hidden = true; });
    });
    window.addEventListener('scroll', () => { tooltip.hidden = true; }, { passive: true });
    back.addEventListener('click', () => show(current - 1));

    form.classList.add('is-quiz');
    progress.hidden = false;
    // Після перемикання мови відповіді вже є: продовжуємо з першого питання без відповіді.
    const picked = form.querySelector('[name="part"]:checked');
    if (picked) highlight(picked.value);
    const next = steps.findIndex((step) => !step.querySelector('input:checked'));
    show(next, false);
})();
