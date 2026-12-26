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
