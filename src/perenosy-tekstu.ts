// Звичайний текст готової сторінки: на телефоні рядок не рветься посеред короткого виразу («9 − 4 = 5», «НСК(4, 6) = 12») чи між
// числом і одиницею («16 см») і не починається зі знака дії чи тире. Сюди входять і підписи під малюнками: їх складають
// компоненти, тож плагін ./perenosy-formul.mjs, який працює з текстом .mdx, їх не бачить. Правила — у scripts/nerozryvno.ts.
// Змінюємо лише пробіли між словами, теги лишаємо як є. Викликає ./middleware.ts.
import { nerozryvno, nerozryvnoUTablytsi } from './scripts/nerozryvno.ts';

const POCHATOK = '<div class="sl-markdown-content">';
// Коментар; скрипт чи стиль цілком; тег (у лапках атрибута може бути «>»); текст.
const CHASTYNA = /<!--[\s\S]*?-->|<(script|style|textarea)\b[\s\S]*?<\/\1>|<(\/?)([a-z][^\s/>]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|[^<]+/gi;
const BEZ_PARY = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
// Не чіпаємо малюнків, кнопок із варіантами й заголовків (їхній текст повторює зміст сторінки). Формули KaTeX уже готові.
const NE_CHIPATY = new Set(['svg', 'button', 'pre', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
const FORMULA = /\sclass="[^"]*\bkatex\b/;

type Pravylo = (tekst: string) => string;
const uTeksti: Pravylo = (t) =>
  nerozryvno(t)
    // Текст поруч із <b>…</b>: «<b>12</b> = 3 · 4» і «3 · 4 = <b>12</b>» теж не рвуться перед знаком.
    .replace(/^ (?=[=≈<>+−·:×—] )| (?=[=≈<>+−·:×—] ?$)/g, '\u00a0')
    // «сім-<b>на</b>-дцять», «<b>три</b>-кутник» — одне слово.
    .replace(/^-(?=\p{L})/u, '\u2060-\u2060')
    .replace(/(?<=\p{L}-)$/u, '\u2060');
const zminyty = (t: string, pravylo: Pravylo) =>
  pravylo(t.replace(/\s*\n\s*/g, ' ').replace(/&(?:lt|#x3c);/gi, '<').replace(/&(?:gt|#x3e);/gi, '>'))
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export function tekstBezRozryviv(storinka: string) {
  const pochatok = storinka.indexOf(POCHATOK);
  if (pochatok < 0) return storinka;
  /** Відкриті теги від початку теми і правило для тексту в кожному з них. */
  const stek: { teh: string; pravylo?: Pravylo }[] = [];
  let kinets = false;
  return (
    storinka.slice(0, pochatok) +
    storinka.slice(pochatok).replace(CHASTYNA, (vse, syryi, zakryto, teh, atrybuty) => {
      if (kinets || syryi || vse.startsWith('<!--')) return vse;
      if (!teh) {
        const { pravylo } = stek.at(-1)!;
        return pravylo && /\S/.test(vse) ? zminyty(vse, pravylo) : vse;
      }
      if (zakryto) {
        while (stek.length && stek.pop()!.teh !== teh);
        kinets = !stek.length;
      } else if (!BEZ_PARY.has(teh) && !atrybuty.endsWith('/')) {
        const zovni = stek.length ? stek.at(-1)!.pravylo : uTeksti;
        const bezZmin = NE_CHIPATY.has(teh) || FORMULA.test(atrybuty);
        stek.push({ teh, pravylo: bezZmin ? undefined : zovni && teh === 'table' ? nerozryvnoUTablytsi : zovni });
      }
      return vse;
    })
  );
}
