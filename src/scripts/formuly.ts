// Формули KaTeX, складені вже в браузері (тренажер): на телефоні переносяться так само, як на сторінках тем, — після
// «=», а не посередині дужок. Правила — у ../perenosy-formul.mjs, рамки .formula-znak — у dytiacha-tema.css.
import { hrupyBlokiv } from '../perenosy-formul.mjs';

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
 * HTML формули (katex.renderToString) → той самий HTML з рамками навколо шматків, які не рвуться. Коли після формули стоїть
 * одиниця чи розділовий знак (`zi_znakom`), останній шматок теж беремо в рамку: інакше «см» переходить на новий рядок сама.
 */
export function bezRozryviv(formula: string, zi_znakom = false) {
  const shablon = document.createElement('template');
  shablon.innerHTML = formula;
  for (const html of shablon.content.querySelectorAll('.katex-html')) {
    const bloky = [...html.children];
    if (!bloky.every((b) => b.classList.contains('katex-base'))) continue;
    for (const hrupa of hrupyBlokiv(bloky.map(yakHast)) as number[][]) {
      if (hrupa.length > 1 || (zi_znakom && hrupa.at(-1) === bloky.length - 1)) ramka(hrupa.map((i) => bloky[i]));
    }
  }
  return shablon.innerHTML;
}
