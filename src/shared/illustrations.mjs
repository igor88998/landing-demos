// Малюнки, спільні для лендингів і головної сторінки.
const COLUMNS = 8;
const ROWS = 3; // 24 місця: стільки панелей дає максимум калькулятора
export const PANEL_COUNT = COLUMNS * ROWS;

const panels = (lit) => Array.from({ length: PANEL_COUNT }, (_, index) =>
    `<rect class="panel${index < lit ? ' panel--on' : ''}" x="${(index % COLUMNS) * 45}" y="${Math.floor(index / COLUMNS) * 48}" width="41" height="44" rx="3"/>`).join('');

export const house = (lit = 0) => `
<svg class="house" viewBox="0 0 640 470" aria-hidden="true">
<defs><linearGradient id="cell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3f7fc4"/><stop offset=".5" stop-color="#1b4f8a"/><stop offset="1" stop-color="#0f2f57"/></linearGradient></defs>
<path fill="#dfe7ee" d="M74 262 124 104l52 158v190H74z"/>
<path fill="#fff" d="M176 256h372v196H176z"/>
<path fill="#d3dde6" d="M176 256h372v16H176z"/>
<path fill="#8f3f2c" d="M430 52h38v56h-38z"/>
<path fill="#c4583f" d="M112 88h390l74 178H186z"/>
<path fill="#8f3f2c" d="m112 88-52 178h14l45-150 62 150h5z"/>
<g transform="translate(133 101) skewX(22.4)">${panels(lit)}</g>
<path fill="#0b1b2b" d="M330 330h66v122h-66z"/><circle cx="384" cy="394" r="4" fill="#ffc21a"/>
<g fill="#ffe08a" stroke="#0b1b2b" stroke-width="5"><path d="M218 322h76v66h-76zM432 322h76v66h-76z"/><path d="M256 322v66M470 322v66" fill="none"/></g>
<g fill="#2f7d5b"><circle cx="596" cy="372" r="42"/><circle cx="572" cy="408" r="30"/><path d="M590 400h12v52h-12z" fill="#5b3a29"/></g>
</svg>`;

const wheel = (cx) => `<circle class="tyre" cx="${cx}" cy="290" r="112"/><g class="spin"><circle class="rim" cx="${cx}" cy="290" r="98"/><path class="rim" d="M${cx - 98} 290h196M${cx} 192v196M${cx - 69} 221l138 138M${cx + 69} 221l-138 138"/></g>`;

// Невидима широка зона, щоб у тонкі деталі було легко влучити.
const hitArea = (path) => `<path d="${path}" stroke="none" stroke-width="56"/>`;

export const bike = `
<svg class="bike" viewBox="0 0 760 430" aria-hidden="true">
<path class="road" d="M0 414h760"/>
<g data-part="wheel">${wheel(170)}${wheel(590)}</g>
<path class="frame" d="M170 290h175L286 112M170 290l122-158h230M345 290l186-138M514 104l76 186"/>
<path class="saddle" d="M244 102c30-6 56-4 86 0"/>
<g data-part="drivetrain">${hitArea('M170 290h175l32 58')}<circle cx="345" cy="290" r="38"/><circle cx="170" cy="290" r="18"/><path d="M170 272 345 252M170 308l175 20M345 290l36 66M360 356h44"/></g>
<g data-part="brakes">${hitArea('M506 82h44l12 48-16 48M236 170l32 24')}<path d="m514 104-8-26h50c36 0 38 46 4 50M526 186l38-16M236 170l32 24M538 78c52 10 34 60 8 100"/></g>
</svg>`;
