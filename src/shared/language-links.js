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
