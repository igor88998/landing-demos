// Збирає всі лендинги: src/landings/<назва>/{page.mjs, style.css, script.js, <мова>.json} -> docs/
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { document } from './src/shared/document.mjs';

const SRC = new URL('./src/', import.meta.url);
const OUT = new URL('./docs/', import.meta.url);
const read = (path) => readFile(new URL(path, SRC), 'utf8');
const readOptional = (path) => read(path).catch(() => '');
const minifyCss = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{};,])\s*/g, '$1').trim();

async function buildLanding(name, shared) {
    const dir = `landings/${name}/`;
    const files = await readdir(new URL(dir, SRC));
    const locales = files.filter((file) => file.endsWith('.json')).map((file) => file.replace('.json', '')).sort().reverse();
    const { render, meta } = await import(new URL(`${dir}page.mjs`, SRC));
    const css = minifyCss(shared.css + (await read(`${dir}style.css`)));
    const js = shared.js + (await readOptional(`${dir}script.js`));

    for (const locale of locales) {
        const text = JSON.parse(await read(`${dir}${locale}.json`));
        const target = new URL(`${name}/${locale}/`, OUT);
        await mkdir(target, { recursive: true });
        await writeFile(new URL('index.html', target), document({ name, locale, locales, text, meta, css, body: render(text) }));
    }
    await writeFile(new URL(`${name}/app.js`, OUT), js);
    return `${name}: ${locales.join(', ')}`;
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const shared = { css: await read('shared/base.css'), js: (await read('shared/language-links.js')) + (await read('shared/lead-form.js')) };
const names = await readdir(new URL('landings/', SRC));
console.log((await Promise.all(names.map((name) => buildLanding(name, shared)))).join('\n'));
await cp(new URL('fonts/', SRC), new URL('fonts/', OUT), { recursive: true });
const home = await import(new URL('home/page.mjs', SRC));
await writeFile(new URL('index.html', OUT), home.render(minifyCss(await read('home/style.css'))));
await writeFile(new URL('.nojekyll', OUT), '');
