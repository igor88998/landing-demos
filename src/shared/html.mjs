const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const esc = (value) => String(value).replace(/[&<>"]/g, (char) => ENTITIES[char]);
export const each = (items, render) => items.map(render).join('');
