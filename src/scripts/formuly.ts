// Тексти тренажера з формулами KaTeX, які складаються вже в браузері: на телефоні вони переносяться так само, як на сторінках
// тем, — після «=», а не посередині дужок. Правила — у ../perenosy-formul.mjs, рамки .formula-znak — у dytiacha-tema.css.
import { hrupyBlokiv, mezhaPislia, mezhiMnozhnykiv, prykleity, susidy } from '../perenosy-formul.mjs';
import { nerozryvno } from './nerozryvno.ts';

// hrupyBlokiv читає дерево HAST, тож переказуємо йому DOM так само.
const yakHast = (v: Node): object => {
  if (v.nodeType !== Node.ELEMENT_NODE) return { type: 'text', value: v.nodeValue ?? '' };
  const e = v as Element;
  const properties = { className: [...e.classList], style: e.getAttribute('style') ?? '' };
  return { type: 'element', tagName: e.localName, properties, children: [...e.childNodes].map(yakHast) };
};

/** Блок «2)(x −» ріжемо між множниками в дужках (як podilytyMnozhnyky на сторінках); перша дитина блока задає висоту рядка. */
function podilytyMnozhnyky(bloky: Element[]) {
  (mezhiMnozhnykiv(bloky.map(yakHast)) as number[][]).forEach((mezhi, n) => {
    for (const i of mezhi.reverse()) {
      const novyi = bloky[n].cloneNode(false) as Element;
      const reshta = [...bloky[n].childNodes].slice(i);
      novyi.append(bloky[n].firstChild!.cloneNode(true), ...reshta);
      bloky[n].after(novyi);
    }
  });
}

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
    if (![...html.children].every((b) => b.classList.contains('katex-base'))) continue;
    podilytyMnozhnyky([...html.children]);
    const bloky = [...html.children];
    for (const hrupa of hrupyBlokiv(bloky.map(yakHast), mezhaPislia(pered)) as number[][]) {
      if (hrupa.length > 1 || (pislia && hrupa.at(-1) === bloky.length - 1)) ramka(hrupa.map((i) => bloky[i]));
    }
  }
  return shablon.innerHTML;
}

export const ekran = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

// «$1$ м² $= 100$ дм²»: «=» стоїть в одній рамці з «1 м²», а не на початку рядка (як vidokremytyZnak на сторінках).
const ZNAK_NA_POCHATKU = /^\s*(?:[=<>]|\\(?:approx|neq?|leq?|geq?|sim|cong)(?![a-z]))\s*(?=\S)/;

/**
 * Текст завдання → HTML: `$…$` — формули, «\n» — новий рядок (варіанти А) … Г)). `abzats` — звичайний текст (умова, підказка,
 * розв'язок), у якому не рвуться й короткі вирази без TeX (див. nerozryvno.ts). Без `katex` формули лишаються текстом.
 */
export function zFormulamy(tekst: string, katex: typeof import('katex').default | null, abzats = false) {
  const prostyi = (s: string) => ekran(abzats ? nerozryvno(s) : s).replace(/\n/g, '<br />');
  const chastyny = tekst.split(/(\$[^$]+\$)/); // текст, формула, текст, формула, …, текст
  if (!katex) return chastyny.map(prostyi).join('');
  /** Готові шматки: текст, формула, текст, формула… */
  const html: string[] = [];
  for (let i = 1; i < chastyny.length; i += 2) {
    const znak = chastyny[i].slice(1, -1).match(ZNAK_NA_POCHATKU)?.[0];
    const slovo = chastyny[i - 1].match(/\S+(?= $)/)?.[0];
    if (znak && chastyny[i - 1].endsWith(' ') && (slovo || html.length)) {
      const pered = slovo ? prostyi(chastyny[i - 1].slice(0, -slovo.length - 1)) : '';
      const zlyva = slovo ? ekran(slovo) : html.pop();
      html.push(`${pered}<span class="formula-znak">${zlyva}\u00a0${katex.renderToString(`${znak}{}`, { throwOnError: false })}</span>`);
      chastyny[i - 1] = '';
      chastyny[i] = `$${chastyny[i].slice(1 + znak.length)}`;
    }
    // Літера варіанта чи дужка перед формулою, одиниця, кома чи крапка після неї не лишаються в іншому рядку: беремо їх з
    // формулою в рамку без переносів. Довга формула в рамці все одно переноситься після «=».
    const [pered, pislia] = susidy(chastyny[i - 1], chastyny[i + 1]);
    const formula = bezRozryviv(katex.renderToString(chastyny[i].slice(1, -1), { throwOnError: false }), pered, pislia);
    html.push(prostyi(chastyny[i - 1].slice(0, chastyny[i - 1].length - pered.length)));
    html.push(pered || pislia ? `<span class="formula-znak">${ekran(prykleity(pered))}${formula}${ekran(prykleity(pislia))}</span>` : formula);
    chastyny[i + 1] = chastyny[i + 1].slice(pislia.length);
  }
  return html.join('') + prostyi(chastyny.at(-1)!);
}
