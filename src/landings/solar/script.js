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
