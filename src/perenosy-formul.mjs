// Переноси формул на телефоні. KaTeX складає формулу з блоків .katex-base і дозволяє браузерові рвати рядок після кожного
// знака: «8 · | 8 = 64», «(x + | 9)», а одиниця чи крапка після формули може перейти на новий рядок сама. Читати таке
// важко, тому блоки, які мають стояти разом, беремо в рамки .formula-znak (у них немає переносів, див. dytiacha-tema.css):
//   — коротка формула («BL = 6») не рветься зовсім;
//   — довша переноситься після «=», «<» і подібних знаків; завеликий шматок — ще й після «+» та «−», потім після «·» і між
//     множниками в дужках: «(x + 2) | (x − 1)», а не посеред дужок;
//   — коротка права частина не лишається на новому рядку сама: «(x − 1) | (x − 4) ≥ 0», а не «(x − 1)(x − 4) ≥ | 0»;
//   — одиниця («16 см»), кінець слова («n-кутник»), крапка, кома, дужка, лапка, тире, літера варіанта («Б) …») чи ✓ лишаються поруч
//     із формулою;
//   — рядок не починається зі знака: у «1 м² = 100 дм²» він рветься після «=».
// Звичайний текст навколо формул — ./perenosy-tekstu.ts.
import { ODYNYTSIA } from './odynytsi.mjs';

const maKlas = (vuzol, klas) => vuzol.type === 'element' && (vuzol.properties?.className ?? []).includes(klas);
const tekst = (vuzol) => (vuzol.type === 'text' ? vuzol.value : (vuzol.children ?? []).map(tekst).join(''));
const ramka = (children) => ({ type: 'element', tagName: 'span', properties: { className: ['formula-znak'] }, children });

// Довгий перелік чисел («4, 8, 3, 7, …») KaTeX не переносить: рядок у нього рветься лише після «=», «+» і подібних знаків,
// тож на телефоні перелік вилазить за екран. Блок .katex-base, де п'ять і більше ком (чи крапок з комою), ділимо на шматки
// після кожної. Пари й координати (одна-дві коми) лишаються цілими.
const podilytyPerelik = (html) => {
  html.children = html.children.flatMap((baza) => {
    if (!maKlas(baza, 'katex-base') || baza.children.filter((d) => maKlas(d, 'mpunct')).length < 5) return [baza];
    const [rozpirka, ...reshta] = baza.children; // перша дитина задає висоту рядка — вона потрібна кожному шматку
    const shmatky = [[]];
    for (const d of reshta) {
      // Кома і пробіл після неї лишаються разом; наступне число починає новий шматок.
      if (!maKlas(d, 'mspace') && shmatky.at(-1).some((x) => maKlas(x, 'mpunct'))) shmatky.push([]);
      shmatky.at(-1).push(d);
    }
    return shmatky.map((dity) => ({ ...baza, children: [structuredClone(rozpirka), ...dity] }));
  });
};

/** Скільки дужок відкриває (+) чи закриває (−) елемент. Сусідні дужки «((» KaTeX складає в один елемент. */
const zminaDuzhok = (vuzol) => {
  const klas = ['mopen', 'mclose'].find((k) => maKlas(vuzol, k));
  if (!klas) return 0;
  const yadro = vuzol.children.find((d) => maKlas(d, klas)) ?? vuzol; // «)²» — дужка й степінь поруч
  return tekst(yadro).length * (klas === 'mopen' ? 1 : -1);
};

// У добутку «(x + 2)(x − 1)(x − 4)» KaTeX ділить формулу лише після «+» і «−», тож блок виглядає як «2)(x −» і рядок рветься
// посеред дужок. Такий блок ріжемо між «)» і «(»: тоді кожен множник можна тримати цілим.
/** Для кожного блока — номери дітей, з яких починається новий множник у дужках. */
export const mezhiMnozhnykiv = (bloky) => {
  let duzhky = 0;
  return bloky.map((vuzol) =>
    vuzol.children.flatMap((d, i) => {
      const novyi = duzhky === 0 && i > 0 && maKlas(d, 'mopen') && maKlas(vuzol.children[i - 1], 'mclose');
      duzhky += zminaDuzhok(d);
      return novyi ? [i] : [];
    }),
  );
};
const podilytyMnozhnyky = (html) => {
  if (!html.children.every((d) => maKlas(d, 'katex-base'))) return;
  const mezhi = mezhiMnozhnykiv(html.children);
  html.children = html.children.flatMap((baza, n) =>
    [0, ...mezhi[n]].map((vid, i, usi) => ({ ...baza, children: [...(i ? [structuredClone(baza.children[0])] : []), ...baza.children.slice(vid, usi[i + 1])] })),
  );
};

// ——— Ширина шматка формули ———
const ROZMIRY = [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.2, 1.44, 1.728, 2.074, 2.488]; // класи KaTeX size1 … size11
const rozmir = (vuzol, klas) => {
  const n = (vuzol.properties?.className ?? []).map((k) => k.match(klas)?.[1]).find(Boolean);
  return n ? ROZMIRY[n - 1] : 1;
};
const SHYRYNY = [
  [/\u200b/, 0],
  [/[⋅·:;,.|′![\]]/, 0.28],
  [/[()]/, 0.39],
  [/[mwжмфшщю]/, 0.86],
  [/[A-ZА-ЯҐЄІЇ=+−±<>≤≥≈∼≠∈⊥→⇒×∪∩⊂△∠□]/, 0.77],
];
const shyrynaZnaka = (z) => SHYRYNY.find(([znaky]) => znaky.test(z))?.[1] ?? 0.52;
/** Приблизна ширина в em (кегль формули): літери, пробіли біля знаків, дріб і степінь — за довшим рядком. */
const shyryna = (vuzol) => {
  if (vuzol.type === 'text') return [...vuzol.value].reduce((s, z) => s + shyrynaZnaka(z), 0);
  if (vuzol.type !== 'element' || vuzol.tagName === 'svg' || maKlas(vuzol, 'vlist-s')) return 0;
  if (maKlas(vuzol, 'nulldelimiter')) return 0.12; // поля дробу
  const vidstupy = [...(vuzol.properties?.style ?? '').matchAll(/(?:margin-right|margin-left|padding-left):(-?[\d.]+)em/g)].reduce((s, m) => s + Number(m[1]), 0);
  const dity = vuzol.children.map(shyryna);
  const usi = maKlas(vuzol, 'vlist') ? Math.max(0, ...dity) : dity.reduce((s, x) => s + x, 0);
  return (usi * rozmir(vuzol, /^size(\d+)$/)) / rozmir(vuzol, /^reset-size(\d+)$/) + vidstupy;
};
const shyrynaRazom = (bazy) => bazy.reduce((s, b) => s + shyryna(b.vuzol), 0);

// ——— Де можна переносити ———
/** Коротша формула не рветься зовсім (близько 135 px). */
const KOROTKA = 6.5;
/** Найширший шматок без переносів: у рядку (вміщається в картку завдання навіть на екрані 320 px) і в окремому блоці. */
const SHMATOK = { riadok: 8.6, blok: 12 };
// Від найкращого місця до найгіршого. «:» — знак ділення, хоч KaTeX і вважає його знаком відношення.
const MISTSIA = [
  (b) => b.u_duzhkakh === 0 && (b.vyd === 'mpunct' || (b.vyd === 'mrel' && b.znak !== ':')),
  (b) => b.u_duzhkakh === 0 && /[+−±]/.test(b.znak),
  (b) => b.u_duzhkakh === 0,
  () => true,
];
const podilyty = (bazy, mistse) => {
  const shmatky = [[]];
  for (const b of bazy) {
    shmatky.at(-1).push(b);
    if (MISTSIA[mistse](b)) shmatky.push([]);
  }
  return shmatky.filter((s) => s.length);
};
const drobyty = (bazy, mistse, mezha) =>
  bazy.length < 2 || mistse === MISTSIA.length || shyrynaRazom(bazy) <= mezha ? [bazy] : podilyty(bazy, mistse).flatMap((s) => drobyty(s, mistse + 1, mezha));

// «… ≥ 0»: один знак після останнього «=» чи «≥» лишаємо з попереднім шматком, якщо разом вони ще вміщаються.
const KHVIST = 0.9;
const zKhvostom = (hrupy, mezha) => {
  if (hrupy.length < 2) return hrupy;
  const [peredostannia, ostannia] = hrupy.slice(-2);
  if (shyrynaRazom(ostannia) > KHVIST || shyrynaRazom([...peredostannia, ...ostannia]) > mezha) return hrupy;
  return [...hrupy.slice(0, -2), [...peredostannia, ...ostannia]];
};

/** Які блоки .katex-base тримати разом: групи їхніх номерів. Те саме — для формул тренажера (scripts/formuly.ts). */
export const hrupyBlokiv = (bloky, mezha = SHMATOK.riadok) => {
  let duzhky = 0;
  const bazy = bloky.map((vuzol, nomer) => {
    for (const d of vuzol.children) duzhky += zminaDuzhok(d);
    const ostannii = vuzol.children.filter((d) => !maKlas(d, 'mspace')).at(-1);
    return { nomer, vuzol, u_duzhkakh: duzhky, vyd: ['mrel', 'mbin', 'mpunct'].find((k) => maKlas(ostannii, k)), znak: tekst(ostannii) };
  });
  const hrupy = shyrynaRazom(bazy) <= KOROTKA ? [bazy] : podilyty(bazy, 0).flatMap((s) => drobyty(s, 1, mezha));
  return zKhvostom(hrupy, mezha).map((h) => h.map((b) => b.nomer));
};

const zhrupuvaty = (html, mezha) => {
  const bloky = html.children;
  if (bloky.length < 2 || !bloky.every((d) => maKlas(d, 'katex-base'))) return;
  html.children = hrupyBlokiv(bloky, mezha).flatMap((h) => (h.length > 1 ? [ramka(h.map((i) => bloky[i]))] : [bloky[h[0]]]));
};

// ——— Сусіди формули ———
// Що тримаємо разом з формулою: після неї — кінець слова («n-кутник», «5-й»), одиниця («16 см», «60 км/год», «25 %»), розділові
// знаки, лапка, дужка, ✓ чи тире («де s — довжина»: рядок з тире не починається); перед нею — дужка, лапка, літера чи номер
// варіанта («Б) 5 · 3», «2) 5 · 3»).
const PISLIA = new RegExp(`^(?:-\\p{L}+|[ \\u00a0\\n](?:${ODYNYTSIA}|%))?[,.;:!?)»…]*(?:\\s(?:[✓✗]|—(?=\\s)))?`, 'u');
const PERED = /(?:(?<!\S)[А-Га-г1-9]\)\s)?[(«]*$/u;
/** Кінець тексту перед формулою і початок тексту після неї, які стоять з нею в одній рамці. */
export const susidy = (doFormuly = '', pisliaFormuly = '') => [doFormuly.match(PERED)[0], pisliaFormuly.match(PISLIA)[0]];
/** Пробіли в рамці нерозривні, а перед «…» — невидимий «з'єднувач слів»: саме там браузер рве рядок навіть у рамці. */
export const prykleity = (znaky) => znaky.replace(/\s/g, '\u00a0').replace(/^…/, '\u2060…');
/** Найширший шматок формули, перед якою стоїть `pered`: «Б) » чи дужка теж займає місце в рядку. */
export const mezhaPislia = (pered) => SHMATOK.riadok - shyryna({ type: 'text', value: pered });

// «$1$ м² $= 100$ дм²»: рядок не має починатися з «=». Знак з початку формули ставимо в одну рамку з попереднім словом чи
// формулою, тоді рядок рветься вже після нього. Читачі екрана беруть формулу з MathML, а вона лишається цілою.
const vidokremytyZnak = (formula, dity) => {
  const html = formula.children.find((x) => maKlas(x, 'katex-html'));
  if (!html || html.children.length < 2 || !html.children.every((b) => maKlas(b, 'katex-base'))) return; // «знак $<$» — окрема річ
  const znak = html.children[0].children.filter((x) => !maKlas(x, 'katex-strut') && !maKlas(x, 'mspace'));
  if (znak.length !== 1 || !maKlas(znak[0], 'mrel') || tekst(znak[0]) === ':') return;
  const tekstPered = dity.at(-1);
  if (tekstPered?.type !== 'text' || !/\s$/.test(tekstPered.value)) return;
  const slovo = tekstPered.value.match(/\S+(?=\s+$)/)?.[0];
  if (!slovo && !['katex', 'formula-znak'].some((k) => dity.length > 1 && maKlas(dity.at(-2), k))) return;
  if (slovo) tekstPered.value = tekstPered.value.slice(0, tekstPered.value.lastIndexOf(slovo));
  else dity.pop();
  const pered = slovo ? { type: 'text', value: slovo } : dity.pop();
  const lyshe = { ...formula, children: [{ ...html, children: [html.children.shift()] }] };
  dity.push(ramka([pered, { type: 'text', value: '\u00a0' }, lyshe]));
};

export default function rehypePerenosyFormul() {
  const obiity = (vuzol, mezha = SHMATOK.riadok) => {
    if (maKlas(vuzol, 'katex')) {
      for (const html of vuzol.children.filter((d) => maKlas(d, 'katex-html'))) {
        podilytyPerelik(html);
        podilytyMnozhnyky(html);
        zhrupuvaty(html, mezha);
      }
      return;
    }
    if (!vuzol.children) return;
    const dity = [];
    vuzol.children.forEach((d, i) => {
      if (maKlas(d, 'katex') && !maKlas(vuzol, 'katex-display')) vidokremytyZnak(d, dity);
      const [poperednii, nastupnyi] = [dity.at(-1), vuzol.children[i + 1]];
      const tekstVuzla = (v) => (maKlas(d, 'katex') && v?.type === 'text' ? v.value : undefined);
      const [pered, pislia] = susidy(tekstVuzla(poperednii), tekstVuzla(nastupnyi));
      obiity(d, maKlas(vuzol, 'katex-display') ? SHMATOK.blok : mezhaPislia(pered));
      // Браузер може розірвати рядок до чи після кожного блока формули, навіть біля нерозривного пробілу. Тому рамка
      // потрібна і формулі з «сусідами», і останньому її шматку.
      if (!pered && !pislia) {
        dity.push(d);
        return;
      }
      if (pered) poperednii.value = poperednii.value.slice(0, -pered.length);
      if (pislia) nastupnyi.value = nastupnyi.value.slice(pislia.length);
      const tekstVuzol = (value) => (value ? [{ type: 'text', value }] : []);
      const html = d.children.find((x) => maKlas(x, 'katex-html'));
      if (html && pislia && !maKlas(html.children.at(-1), 'formula-znak')) html.children.push(ramka([html.children.pop()]));
      dity.push(ramka([...tekstVuzol(prykleity(pered)), d, ...tekstVuzol(prykleity(pislia))]));
    });
    vuzol.children = dity;
  };
  return (derevo) => obiity(derevo);
}
