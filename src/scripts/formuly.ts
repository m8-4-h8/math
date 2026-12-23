// Тексти тренажера з формулами KaTeX, які складаються вже в браузері: на телефоні вони переносяться так само, як на сторінках
// тем, — після «=», а не посередині дужок. Правила — у ../perenosy-formul.mjs, рамки .formula-znak — у dytiacha-tema.css.
import { hrupyBlokiv, mezhaPislia, prykleity, susidy } from '../perenosy-formul.mjs';
import { nerozryvno } from './nerozryvno.ts';

// hrupyBlokiv читає дерево HAST, тож переказуємо йому DOM так само.
const yakHast = (v: Node): object => {
  if (v.nodeType !== Node.ELEMENT_NODE) return { type: 'text', value: v.nodeValue ?? '' };
  const e = v as Element;
  const properties = { className: [...e.classList], style: e.getAttribute('style') ?? '' };
  return { type: 'element', tagName: e.localName, properties, children: [...e.childNodes].map(yakHast) };
};

const ramka = (bloky: Element[]) => {
  const r = document.createElement('span');
  r.className = 'formula-znak';
  bloky[0].before(r);
  r.append(...bloky);
};

/**
 * HTML формули (katex.renderToString) → той самий HTML з рамками навколо шматків, які не рвуться. `pered` і `pislia` — текст, що
 * стоїть з формулою в одній рамці. Коли після неї є одиниця чи розділовий знак, останній шматок теж беремо в рамку: інакше
 * «см» переходить на новий рядок сама.
 */
function bezRozryviv(formula: string, pered = '', pislia = '') {
  const shablon = document.createElement('template');
  shablon.innerHTML = formula;
  for (const html of shablon.content.querySelectorAll('.katex-html')) {
    const bloky = [...html.children];
    if (!bloky.every((b) => b.classList.contains('katex-base'))) continue;
    for (const hrupa of hrupyBlokiv(bloky.map(yakHast), mezhaPislia(pered)) as number[][]) {
      if (hrupa.length > 1 || (pislia && hrupa.at(-1) === bloky.length - 1)) ramka(hrupa.map((i) => bloky[i]));
    }
  }
  return shablon.innerHTML;
}

export const ekran = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/**
 * Текст завдання → HTML: `$…$` — формули, «\n» — новий рядок (варіанти А) … Г)). `abzats` — звичайний текст (умова, підказка,
 * розв'язок), у якому не рвуться й короткі вирази без TeX (див. nerozryvno.ts). Без `katex` формули лишаються текстом.
 */
export function zFormulamy(tekst: string, katex: typeof import('katex').default | null, abzats = false) {
  const prostyi = (s: string) => ekran(abzats ? nerozryvno(s) : s).replace(/\n/g, '<br />');
  const chastyny = tekst.split(/(\$[^$]+\$)/); // текст, формула, текст, формула, …, текст
  if (!katex) return chastyny.map(prostyi).join('');
  let rezultat = '';
  for (let i = 1; i < chastyny.length; i += 2) {
    // Літера варіанта чи дужка перед формулою, одиниця, кома чи крапка після неї не лишаються в іншому рядку: беремо їх з
    // формулою в рамку без переносів. Довга формула в рамці все одно переноситься після «=».
    const [pered, pislia] = susidy(chastyny[i - 1], chastyny[i + 1]);
    const formula = bezRozryviv(katex.renderToString(chastyny[i].slice(1, -1), { throwOnError: false }), pered, pislia);
    rezultat += prostyi(chastyny[i - 1].slice(0, chastyny[i - 1].length - pered.length));
    rezultat += pered || pislia ? `<span class="formula-znak">${ekran(prykleity(pered))}${formula}${ekran(prykleity(pislia))}</span>` : formula;
    chastyny[i + 1] = chastyny[i + 1].slice(pislia.length);
  }
  return rezultat + prostyi(chastyny.at(-1)!);
}
