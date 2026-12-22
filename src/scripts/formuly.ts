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

/** HTML формули (katex.renderToString) → той самий HTML з рамками навколо шматків, які не рвуться. */
export function bezRozryviv(formula: string) {
  const shablon = document.createElement('template');
  shablon.innerHTML = formula;
  for (const html of shablon.content.querySelectorAll('.katex-html')) {
    const bloky = [...html.children];
    if (!bloky.every((b) => b.classList.contains('katex-base'))) continue;
    for (const hrupa of hrupyBlokiv(bloky.map(yakHast)) as number[][]) {
      if (hrupa.length < 2) continue;
      const ramka = document.createElement('span');
      ramka.className = 'formula-znak';
      bloky[hrupa[0]].before(ramka);
      ramka.append(...hrupa.map((i) => bloky[i]));
    }
  }
  return shablon.innerHTML;
}
