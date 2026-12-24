// Аксіоми стереометрії та наслідки з них (Істер, геометрія 10, § 1): на яке твердження спирається висновок, чи лежить
// точка в площині, чи лежать чотири вершини в одній площині; по якій прямій перетинаються дві площини (шукаємо дві
// спільні точки) і на якій прямій лежить точка перетину прямої з гранню; де саме вона лежить (подібні трикутники), який
// відрізок не є стороною перерізу, периметр і площа найпростішого перерізу. Розміщення рахуємо за координатами.
import { type Henerator, type TrenZavdannia, type Vypadok, nsd } from '../dopomoha.ts';
import { TILA, type Mistse, type VydTila, imiaHrani, mnohohrannyk, peretynPriamykh, rebraTila, spilnaHran, tochkyTila, uPloshchyni } from '../pererizy.ts';
import { PLOSHCHYNY_PAR, type V3, nazva, nul, riz, rozmishchennia, tnazva, tploshchyna, vekt } from '../prostir.ts';

const BUKVY = ['А', 'Б', 'В'];

// ——— Рівень 1: на що спираємося, чи лежить точка в площині ———

const FAKTY = {
  try: 'через три точки, що не лежать на одній прямій, проходить єдина площина',
  dvi: 'якщо дві точки прямої лежать у площині, то й уся пряма лежить у ній',
  spilna: 'якщо дві площини мають спільну точку, то вони перетинаються по прямій, що проходить через неї',
  priamaTochka: 'через пряму і точку поза нею проходить єдина площина',
  dviPriami: 'через дві прямі, що перетинаються, проходить єдина площина',
};
type Fakt = keyof typeof FAKTY;

// [ситуація з висновком, на що він спирається, пояснення]
const SYTUATSII: [string, Fakt, string][] = [
  ['Фотограф ставить камеру на штатив із трьома ніжками, і той не хитається навіть на нерівній землі.', 'try', 'Кінці трьох ніжок — три точки не на одній прямій. Площина через них є завжди, і вона єдина.'],
  ['Тесляр приклав лінійку до дошки. Вона торкається дошки у двох місцях, а між ними видно щілину. Отже, дошка нерівна.', 'dvi', 'Якби поверхня дошки була площиною, лінійка, що торкається її у двох точках, прилягала б до неї всією довжиною.'],
  ['Стіна і стеля мають спільну точку в кутку кімнати. Отже, вони мають і спільну пряму.', 'spilna', 'Площини стіни і стелі різні й мають спільну точку, тож перетинаються по прямій — це лінія стику.'],
  ['Аркуш паперу зігнули. Лінія згину — пряма.', 'spilna', 'Половини зігнутого аркуша лежать у різних площинах, а спільні точки двох площин утворюють пряму.'],
  ['Столяр натягнув між кінцями ніжок стола дві нитки навхрест. Нитки торкнулися одна одної. Отже, кінці всіх чотирьох ніжок лежать в одній площині.', 'dviPriami', 'Нитки — дві прямі, що перетинаються. Через них проходить площина, і кінці всіх ніжок лежать у ній.'],
  ['Двері обертаються навколо прямої, на якій лежать завіси. Щоб двері стояли нерухомо, досить одного замка.', 'priamaTochka', 'Завіси лежать на прямій, замок — точка поза нею. Разом вони задають єдине положення площини дверей.'],
  ['Точки $M$ і $N$ лежать на сторонах $AB$ і $BC$ трикутника $ABC$. Отже, пряма $MN$ лежить у площині цього трикутника.', 'dvi', 'Точки $M$ і $N$ лежать у площині трикутника, тож у ній лежить і вся пряма $MN$.'],
  ['Дві грані піраміди мають спільну вершину $S$. Отже, площини цих граней перетинаються по прямій, що проходить через $S$.', 'spilna', 'Площини граней різні, а точка $S$ у них спільна.'],
  ['Діагоналі чотирикутника $ABCD$ перетинаються. Отже, усі його вершини лежать в одній площині.', 'dviPriami', 'Через прямі $AC$ і $BD$, що перетинаються, проходить площина. Усі чотири вершини лежать на цих прямих, тож і в площині.'],
  ['Пряма проходить через центр кола і через точку на ньому. Отже, уся пряма лежить у площині кола.', 'dvi', 'Центр кола і точка на ньому лежать у площині кола. Це дві точки прямої, тож лежить і вся пряма.'],
  ['Площини $\\alpha$ і $\\beta$ проходять через точки $A$, $B$ і $C$, що не лежать на одній прямій. Отже, $\\alpha$ і $\\beta$ збігаються.', 'try', 'Через такі три точки проходить лише одна площина, тож різними $\\alpha$ і $\\beta$ бути не можуть.'],
  ['Площини $\\alpha$ і $\\beta$ різні, точка $M$ належить обом. Отже, є ціла пряма, що лежить в обох площинах.', 'spilna', 'Спільна точка двох різних площин завжди лежить на їхній спільній прямій.'],
  ['Пряма $a$ має з площиною $\\alpha$ дві спільні точки. Отже, кожна точка прямої $a$ належить $\\alpha$.', 'dvi', 'Двох спільних точок досить: тоді вся пряма лежить у площині.'],
  ['Пряма $a$ і точка $M$ поза нею лежать і в площині $\\alpha$, і в площині $\\beta$. Отже, $\\alpha$ і $\\beta$ збігаються.', 'priamaTochka', 'Через пряму і точку поза нею проходить лише одна площина.'],
  ['Прямі $a$ і $b$ перетинаються, і кожна лежить і в площині $\\alpha$, і в площині $\\beta$. Отже, $\\alpha$ і $\\beta$ збігаються.', 'dviPriami', 'Через дві прямі, що перетинаються, проходить лише одна площина.'],
  ['Сторони $AB$ і $AC$ трикутника лежать у площині $\\alpha$. Отже, сторона $BC$ теж лежить у ній.', 'dvi', 'Точки $B$ і $C$ належать $\\alpha$, тож у цій площині лежить уся пряма $BC$.'],
];

function naShchoSpyraietsia(r: Vypadok): TrenZavdannia {
  const [tekst, fakt, chomu] = r.vybir(SYTUATSII);
  // Факти про єдину площину схожі між собою, тож разом із правильним пропонуємо лише два інші за змістом.
  const inshi: Fakt[] = fakt === 'dvi' ? ['spilna', r.vybir(['try', 'priamaTochka', 'dviPriami'] as const)] : fakt === 'spilna' ? ['dvi', r.vybir(['try', 'priamaTochka', 'dviPriami'] as const)] : ['dvi', 'spilna'];
  const spysok = r.peremishaty([fakt, ...inshi]);
  return {
    pytannia: `${tekst} На яке твердження спирається цей висновок? ${spysok.map((x, i) => `${BUKVY[i]}) ${FAKTY[x]}`).join('; ')}.`,
    vidpovid: BUKVY[spysok.indexOf(fakt)],
    varianty: BUKVY,
    pidkazka: 'Випиши, що відомо (точки, прямі чи площини) і що з цього випливає. Тоді шукай твердження з таким самим початком і кінцем.',
    rozviazok: `${chomu} Це твердження ${BUKVY[spysok.indexOf(fakt)]}.`,
  };
}

function chyVPloshchyni(r: Vypadok): TrenZavdannia {
  const [A, B, C] = r.vybir(['ABC', 'DEF', 'KLN', 'PQR']);
  const [M, K] = r.vybir(['MT', 'XY', 'ST']);
  const vyd = r.vybir(['M', 'K', 'obydvi', 'zhodna'] as const);
  const [vM, vK] = [vyd === 'M' || vyd === 'obydvi', vyd === 'K' || vyd === 'obydvi'];
  const zovni = r.peremishaty([A, B]);
  // Пряма для кожної точки: AB (лежить у площині) або AC чи BC (перетинає її лише в одній точці).
  const [pM, pK] = [vM ? A + B : zovni[0] + C, vK ? A + B : zovni[1] + C];
  const zast = [vM ? '' : zovni[0], vK ? '' : zovni[1]];
  const umova = vyd === 'obydvi'
    ? `Точки $${M}$ і $${K}$ лежать на прямій $${A}${B}$ поза відрізком $${A}${B}$.`
    : `Точка $${M}$ лежить на прямій $${pM}$${zast[0] ? ` і не збігається з $${zast[0]}$` : ''}, а точка $${K}$ — на прямій $${pK}$${zast[1] ? ` і не збігається з $${zast[1]}$` : ''}.`;
  const vNii = `Пряма $${A}${B}$ має з площиною дві спільні точки, тож уся лежить у $\\alpha$`;
  const poza = (p: string, z: string) => `Пряма $${p}$ перетинає $\\alpha$ лише в точці $${z}$`;
  const VIDP = { M: `лише ${M}`, K: `лише ${K}`, obydvi: 'обидві', zhodna: 'жодна' };
  return {
    pytannia: `Точки $${A}$ і $${B}$ лежать у площині $\\alpha$, а точка $${C}$ — ні. ${umova} Які з точок $${M}$ і $${K}$ лежать у площині $\\alpha$?`,
    vidpovid: VIDP[vyd],
    varianty: Object.values(VIDP),
    pidkazka: 'Порахуй, скільки спільних точок має кожна пряма з площиною. Дві точки — і вся пряма в ній. А якщо одна?',
    rozviazok:
      vyd === 'obydvi' ? `${vNii}, і точки $${M}$ та $${K}$ теж. Байдуже, що вони поза відрізком.`
        : vyd === 'zhodna' ? `${poza(pM, zast[0])}, а $${pK}$ — лише в точці $${zast[1]}$. Тож ні $${M}$, ні $${K}$ у площині не лежать.`
          : vyd === 'M' ? `${vNii}, і точка $${M}$ теж. ${poza(pK, zast[1])}, тож $${K}$ — поза площиною.`
            : `${vNii}, і точка $${K}$ теж. ${poza(pM, zast[0])}, тож $${M}$ — поза площиною.`,
  };
}

const thran = (g: string[]) => tploshchyna(imiaHrani(g));
const VERSH = Object.keys(TILA.kub.vershyny);
const V8 = TILA.kub.vershyny;
const tt = (x: string[]) => x.map((v) => `$${tnazva(v)}$`).join(', ').replace(/, ([^,]*)$/, ' і $1');

function chotyryVershyny(r: Vypadok): TrenZavdannia {
  const tak = r.shans();
  for (;;) {
    const v = r.peremishaty(VERSH).slice(0, 4).sort((a, b) => a.length - b.length || a.localeCompare(b));
    const pl = PLOSHCHYNY_PAR.find((g) => v.every((x) => g.includes(x as never)));
    if (Boolean(pl) !== tak) continue;
    const hran = PLOSHCHYNY_PAR.slice(0, 6).includes(pl!);
    if (hran && r.shans(0.7)) continue;
    const malunok = mnohohrannyk({ vyd: 'kub', vydileni: v });
    const base = {
      pytannia: `$ABCDA_1B_1C_1D_1$ — куб. Чи лежать точки ${tt(v)} в одній площині?`,
      malunok,
      vidpovid: tak ? 'так' : 'ні',
      varianty: ['так', 'ні'],
      pidkazka: 'Сполучи точки попарно. Якщо дві прямі перетинаються або паралельні, то всі чотири точки в одній площині.',
    };
    if (tak) {
      const [a, b, c, d] = pl!;
      return { ...base, rozviazok: hran ? `Так: усі чотири точки — вершини грані $${thran(pl!)}$.` : `Так: прямі $${tnazva(a)}${tnazva(b)}$ і $${tnazva(d)}${tnazva(c)}$ паралельні, тож через них проходить площина, і всі чотири точки лежать у ній.` };
    }
    // Не в одній площині: три точки лежать у площині з іншою четвертою вершиною або дві прямі мимобіжні.
    const trio = PLOSHCHYNY_PAR.find((g) => v.filter((x) => g.includes(x as never)).length === 3);
    if (trio) {
      const t = v.filter((x) => trio.includes(x as never));
      const z = v.find((x) => !t.includes(x))!;
      return { ...base, rozviazok: `Ні: точки ${tt(t)} задають площину $${thran(trio)}$. Точка $${tnazva(z)}$ у ній не лежить.` };
    }
    if (rozmishchennia(V8[v[0]], V8[v[1]], V8[v[2]], V8[v[3]]) !== 'мимобіжні') throw new Error('чотири вершини: очікували мимобіжні прямі');
    return { ...base, rozviazok: `Ні: $${tnazva(v[0])}${tnazva(v[1])}$ і $${tnazva(v[2])}${tnazva(v[3])}$ — непаралельні діагоналі протилежних граней. Вони не перетинаються, тож спільної площини не мають.` };
  }
}

// ——— Рівень 2: лінія перетину площин, точка перетину прямої з площиною ———

interface Konf {
  vyd: VydTila;
  /** Додаткові точки і що про них сказати в умові. */
  tochky: Record<string, Mistse>;
  umova: string;
  /** Площини, назви яких беремо в умову. */
  ploshchyny: string[][];
  linii?: { vid: [string, string]; k?: number; tonka?: boolean }[];
}
const DIAH: Konf['linii'] = [{ vid: ['A', 'C'], tonka: true }, { vid: ['B', 'D'], tonka: true }];
const z = (s: string) => s.match(/[A-Z]1?/g)!;
const KONF: Konf[] = [
  { vyd: 'tetraedr', tochky: { M: ['D', 'A', 0.55] }, umova: 'точка $M$ лежить на ребрі $AD$', ploshchyny: ['MBC', 'ABD', 'ACD'].map(z) },
  { vyd: 'tetraedr', tochky: { M: ['D', 'B', 0.45] }, umova: 'точка $M$ лежить на ребрі $BD$', ploshchyny: ['MAC', 'ABD', 'BCD'].map(z) },
  { vyd: 'tetraedr', tochky: { M: ['D', 'A', 0.6], N: ['D', 'B', 0.4] }, umova: 'точка $M$ лежить на ребрі $AD$, точка $N$ — на ребрі $BD$', ploshchyny: ['MNC', 'ABD', 'BCD', 'ACD', 'MBC', 'NAC'].map(z) },
  { vyd: 'tetraedr', tochky: { M: ['A', 'B', 0.4], N: ['B', 'C', 0.45] }, umova: 'точка $M$ лежить на ребрі $AB$, точка $N$ — на ребрі $BC$', ploshchyny: ['DMC', 'DAN', 'ABD', 'BCD', 'ABC', 'DMN'].map(z) },
  { vyd: 'piramida', tochky: { O: [['A', 'C'], ['B', 'D']] }, umova: 'точка $O$ — перетин діагоналей $AC$ і $BD$', ploshchyny: ['SAC', 'SBD', 'ABC', 'SAB', 'SCD'].map(z), linii: DIAH },
  { vyd: 'piramida', tochky: { O: [['A', 'C'], ['B', 'D']], M: ['S', 'C', 0.45] }, umova: 'точка $O$ — перетин діагоналей $AC$ і $BD$, точка $M$ лежить на ребрі $SC$', ploshchyny: ['MBD', 'SAC', 'SBC', 'SCD', 'ABC', 'SBD'].map(z), linii: DIAH },
  { vyd: 'piramida', tochky: { M: ['S', 'B', 0.45], N: ['S', 'D', 0.45] }, umova: 'точка $M$ лежить на ребрі $SB$, точка $N$ — на ребрі $SD$', ploshchyny: ['MAC', 'NAC', 'SAB', 'SBC', 'SCD', 'SAD', 'ABC', 'SBD'].map(z) },
  { vyd: 'kub', tochky: { O: [['A', 'C'], ['B', 'D']] }, umova: 'точка $O$ — перетин діагоналей $AC$ і $BD$', ploshchyny: ['ACC1', 'BDD1', 'A1BD', 'AB1C', 'C1BD', 'ACD1'].map(z), linii: DIAH },
  { vyd: 'kub', tochky: { M: ['B', 'B1', 0.45] }, umova: 'точка $M$ лежить на ребрі $BB_1$', ploshchyny: ['AMC', 'ABB1', 'BCC1', 'D1MC1', 'AMD', 'A1MC1', 'CDM'].map(z) },
  { vyd: 'kub', tochky: { O: [['A', 'C'], ['B', 'D']], M: ['C', 'C1', 0.45] }, umova: 'точка $O$ — перетин діагоналей $AC$ і $BD$, точка $M$ лежить на ребрі $CC_1$', ploshchyny: ['MBD', 'ACC1', 'BCC1', 'CDD1', 'A1BD'].map(z), linii: DIAH },
  { vyd: 'pryzma', tochky: { M: ['A', 'A1', 0.45], N: ['B', 'B1', 0.6] }, umova: 'точка $M$ лежить на ребрі $AA_1$, точка $N$ — на ребрі $BB_1$', ploshchyny: ['MNC', 'ABB1', 'ACC1', 'BCC1', 'MB1C1', 'MBC'].map(z) },
];

/** Порядок букв у назві прямої: як у списку точок тіла, додаткові — в кінці. */
const imiaPriamoi = (p: string[], vsi: string[]) => [...p].sort((a, b) => vsi.indexOf(a) - vsi.indexOf(b)).map(nazva).join('');

/** Чому точка n лежить у площинах `de` (у назвах яких її немає): на прямій через дві точки назви, у грані чи завдяки паралельним ребрам. */
function chomuSpilna(n: string, de: string[][], T: Record<string, V3>, vyd: VydTila) {
  if (!de.length) return '';
  const priami = de.map((g) => {
    const para = g.flatMap((a, i) => g.slice(i + 1).map((b) => [a, b])).find(([a, b]) => nul(vekt(riz(T[b], T[a]), riz(T[n], T[a]))));
    return para && [...para].sort((a, b) => a.length - b.length || (b === 'S' ? 1 : a === 'S' ? -1 : a.localeCompare(b)));
  });
  const tn = `$${tnazva(n)}$`;
  if (de.length === 2 && priami[0] && priami[1]) return `Точка ${tn} лежить на прямих $${tploshchyna(priami[0])}$ і $${tploshchyna(priami[1])}$, тож належить обом площинам.`;
  return de.map((g, i) => {
    if (priami[i]) return `Точка ${tn} лежить на прямій $${tploshchyna(priami[i])}$, тож і в площині $${tploshchyna(g)}$.`;
    const hran = spilnaHran(vyd, T[n], ...g.map((x) => T[x]));
    if (hran) return `Точка ${tn} — вершина грані $${thran(hran)}$, тож лежить у площині $${tploshchyna(g)}$.`;
    // Діагональна площина: через точку n проходить бічне ребро, паралельне ребру з назви площини.
    const inshe = (v: string) => (v.endsWith('1') ? v[0] : `${v}1`);
    const v = g.find((x) => g.includes(inshe(x)));
    if (!v) throw new Error(`${n} у площині ${g.join('')}: немає пояснення`);
    return `Площина $${tploshchyna(g)}$ проходить і через ${tn}, бо $${n[0]}${n[0]}_1 \\parallel ${v[0]}${v[0]}_1$.`;
  }).join(' ');
}

function liniiaPeretynu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const k = r.vybir(KONF);
    const T = tochkyTila(k.vyd, k.tochky);
    const vsi = Object.keys(T);
    const [p, q] = r.peremishaty(k.ploshchyny).slice(0, 2);
    const u = (g: string[]) => vsi.filter((n) => uPloshchyni(T[n], g.map((x) => T[x])));
    const [vp, vq] = [u(p), u(q)];
    const spilni = vp.filter((n) => vq.includes(n));
    // Площини різні, спільних точок рівно дві, і принаймні однієї з них немає в назві однієї з площин.
    if (p.every((n) => vq.includes(n)) || spilni.length !== 2) continue;
    if (p.filter((n) => q.includes(n)).length > 1) continue;
    const naPriamii = (x: string[]) => x.every((n) => nul(vekt(riz(T[spilni[1]], T[spilni[0]]), riz(T[n], T[spilni[0]]))));
    const kandydaty = [vp, vq].flatMap((g) => g.flatMap((a, i) => g.slice(i + 1).map((b) => [a, b]))).filter((x) => !naPriamii(x));
    // Спершу прямі, що проходять через одну зі спільних точок: вони найбільше схожі на правильну.
    const blyzki = r.peremishaty(kandydaty.filter((x) => x.some((n) => spilni.includes(n))));
    const inshi = [...new Set([...blyzki, ...r.peremishaty(kandydaty)].map((x) => imiaPriamoi(x, vsi)))].slice(0, 3);
    if (inshi.length < 3) continue;
    const vid = imiaPriamoi(spilni, vsi);
    const poiasn = spilni.map((n) => chomuSpilna(n, [p, q].filter((g) => !g.includes(n)), T, k.vyd)).filter(Boolean).join(' ');
    return {
      pytannia: `${TILA[k.vyd].umova}, ${k.umova}. По якій прямій перетинаються площини $${tploshchyna(p)}$ і $${tploshchyna(q)}$?`,
      malunok: mnohohrannyk({ vyd: k.vyd, tochky: k.tochky, linii: k.linii }),
      vidpovid: vid,
      varianty: r.peremishaty([vid, ...inshi]),
      pidkazka: 'Шукай дві точки, які лежать в обох площинах. Точка на ребрі належить обом граням, що сходяться в цьому ребрі.',
      rozviazok: `${poiasn} Отже, спільні точки площин — $${tnazva(spilni[0])}$ і $${tnazva(spilni[1])}$, і площини перетинаються по прямій $${tnazva(spilni[0])}${tnazva(spilni[1])}$.`,
    };
  }
}

/** Пряма через дві точки однієї грані перетинає площину іншої грані — на якій прямій лежить точка перетину. */
function deTochkaPeretynu(r: Vypadok): TrenZavdannia {
  for (;;) {
    const vyd = r.vybir(['kub', 'paralelepiped', 'pryzma', 'tetraedr', 'piramida'] as const);
    const { hrani, vershyny } = TILA[vyd];
    const F = r.vybir(hrani);
    const storony = F.map((v, i): [string, string] => [v, F[(i + 1) % F.length]]);
    const [s1, s2] = r.peremishaty(storony).slice(0, 2);
    const rebro = r.vybir(storony);
    if (rebro === s1 || rebro === s2) continue;
    const G = hrani.find((g) => g !== F && rebro.every((v) => g.includes(v)))!;
    const tochky: Record<string, Mistse> = { M: [...s1, r.vybir([0.3, 0.45, 0.55, 0.7])], N: [...s2, r.vybir([0.3, 0.45, 0.55, 0.7])] };
    const T = tochkyTila(vyd, tochky);
    const X = peretynPriamykh(T.M, T.N, T[rebro[0]], T[rebro[1]]);
    if (!X || X.some((c) => Math.abs(c) > 6)) continue;
    const vsi = Object.keys(vershyny);
    const naPriamii = ([a, b]: [string, string]) => nul(vekt(riz(T[b], T[a]), riz(X, T[a])));
    const inshi = r.peremishaty([...storony, ...G.map((v, i): [string, string] => [v, G[(i + 1) % G.length]])].filter((x) => !naPriamii(x)));
    const varianty = [...new Set(inshi.map((x) => imiaPriamoi(x, vsi)))].slice(0, 3);
    const vid = imiaPriamoi(rebro, vsi);
    const tG = tploshchyna(imiaHrani(G).slice(0, 3));
    const reb = (s: [string, string]) => `$${tnazva([...s].sort((a, b) => vsi.indexOf(a) - vsi.indexOf(b))[0])}${tnazva([...s].sort((a, b) => vsi.indexOf(a) - vsi.indexOf(b))[1])}$`;
    return {
      pytannia: `${TILA[vyd].umova}. Точка $M$ лежить на ребрі ${reb(s1)}, точка $N$ — на ребрі ${reb(s2)}. Пряма $MN$ перетинає площину $${tG}$ у точці $X$. На якій прямій лежить точка $X$?`,
      malunok: mnohohrannyk({ vyd, tochky, linii: [{ vid: ['M', 'N'] }] }),
      vidpovid: vid,
      varianty: r.peremishaty([vid, ...varianty]),
      pidkazka: `У якій грані лежить уся пряма $MN$? Точка $X$ належить і площині цієї грані, і площині $${tG}$.`,
      rozviazok: `Точки $M$ і $N$ лежать у площині $${thran(F)}$, тож у ній лежить уся пряма $MN$, і точка $X$ теж. Отже, $X$ — спільна точка площин $${thran(F)}$ і $${thran(G)}$, а вони перетинаються по прямій ${reb(rebro)}.`,
    };
  }
}

// ——— Рівень 3: слід прямої, найпростіший переріз ———

/** Прямокутні трикутники з цілими сторонами для діагоналі основи. */
const TRIIKY: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]];

function slidPriamoi(r: Vypadok): TrenZavdannia {
  const diahonal = r.shans(0.4);
  for (;;) {
    // P і Q — вершини основи, над якими лежать точки M і N; d = PQ; m > n, тож X — за точкою Q (Q — не D: там X сховалася б за тілом).
    const [P, Q] = r.vybir(diahonal ? ['AC', 'CA', 'DB'] : ['AB', 'BA', 'BC', 'CB', 'DC', 'DA']);
    const [k1, k2, d0] = r.vybir(TRIIKY);
    const [a, b] = r.shans() ? [k1, k2] : [k2, k1];
    const a0 = r.chyslo(4, 15);
    const [d, bichne] = diahonal ? [d0, r.chyslo(5, Math.round(0.9 * d0))] : [a0, a0];
    const [m, n] = [r.chyslo(2, bichne - 1), r.chyslo(1, bichne - 1)];
    if (m <= n || (n * d) % (m - n)) continue;
    const x = (n * d) / (m - n);
    if (x > (diahonal ? 0.9 : 1.6) * d || x === d) continue;
    const vyd = diahonal ? 'paralelepiped' : 'kub';
    const tochky: Record<string, Mistse> = { M: [P, `${P}1`, m / bichne], N: [Q, `${Q}1`, n / bichne], X: [['M', 'N'], [P, Q]] };
    const [PQ, PX, QX] = [`${P}${Q}`, `${P}X`, `${Q}X`];
    const shukatyQX = r.shans(0.7);
    const g = nsd(m, n);
    return {
      pytannia: `${diahonal ? `$ABCDA_1B_1C_1D_1$ — прямокутний паралелепіпед, $AB = ${a}$ см, $BC = ${b}$ см` : `Ребро куба $ABCDA_1B_1C_1D_1$ дорівнює $${d}$ см`}. Точка $M$ лежить на ребрі $${P}${P}_1$, точка $N$ — на ребрі $${Q}${Q}_1$, $${P}M = ${m}$ см, $${Q}N = ${n}$ см. Пряма $MN$ перетинає площину $ABC$ у точці $X$. Знайди $${shukatyQX ? QX : PX}$.`,
      malunok: mnohohrannyk({ vyd, tochky, rozmiry: diahonal ? [a, b, bichne] : undefined, linii: [{ vid: ['M', 'X'], priama: true }, { vid: [P, 'X'], k: 1 }] }),
      vidpovid: shukatyQX ? x : x + d,
      odynytsi: 'см',
      pidkazka: `Точка $X$ лежить на прямій $${PQ}$. Прямі $${P}M$ і $${Q}N$ паралельні, тож трикутники $X${Q}N$ і $X${P}M$ подібні.`,
      rozviazok:
        `${diahonal ? `$${PQ} = \\sqrt{${a}^2 + ${b}^2} = ${d}$ см. ` : ''}$\\triangle X${Q}N \\sim \\triangle X${P}M$, тож $${QX} : ${PX} = ${n} : ${m}${g > 1 ? ` = ${n / g} : ${m / g}` : ''}$. ` +
        `Нехай $${QX} = x$, тоді $${PX} = x + ${d}$ і $${m}x = ${n === 1 ? `x + ${d}` : `${n}(x + ${d})`}$, звідки $${m - n === 1 ? '' : m - n}x = ${n * d}$, $x = ${x}$ см.${shukatyQX ? '' : ` Отже, $${PX} = ${x} + ${d} = ${x + d}$ см.`}`,
    };
  }
}

function neStorona(r: Vypadok): TrenZavdannia {
  for (;;) {
    const vyd = r.vybir(['tetraedr', 'kub', 'pryzma', 'piramida'] as const);
    const vsi = Object.keys(TILA[vyd].vershyny);
    const rebra = r.peremishaty(rebraTila(vyd)).slice(0, 3).map((e) => [...e].sort((a, b) => vsi.indexOf(a) - vsi.indexOf(b)) as [string, string]);
    const tochky = Object.fromEntries(['M', 'N', 'K'].map((n, i) => [n, [...rebra[i], r.vybir([0.4, 0.45, 0.55, 0.6])] as Mistse]));
    const T = tochkyTila(vyd, tochky);
    const pary: [string, string][] = [['M', 'N'], ['N', 'K'], ['M', 'K']];
    const hrani = pary.map(([p, q]) => spilnaHran(vyd, T[p], T[q]));
    if (hrani.filter((g) => !g).length !== 1) continue;
    const i = hrani.findIndex((g) => !g);
    const storony = pary.map(([p, q], j) => [`$${p}${q}$`, hrani[j]] as const).filter(([, g]) => g);
    return {
      pytannia: `${TILA[vyd].umova}. Точки $M$, $N$ і $K$ лежать на ребрах ${rebra.map((e) => `$${tploshchyna(e)}$`).join(', ').replace(/, ([^,]*)$/, ' і $1')}. Проведено переріз площиною $MNK$. Який із відрізків $MN$, $NK$, $MK$ не є стороною перерізу?`,
      malunok: mnohohrannyk({ vyd, tochky }),
      vidpovid: pary[i].join(''),
      varianty: pary.map((x) => x.join('')),
      pidkazka: 'Сторона перерізу лежить у грані. Для кожної пари точок знайди грань, якій належать обидві.',
      rozviazok: `${storony.map(([s, g]) => `${s} лежить у грані $${thran(g!)}$`).join(', ')} — це сторони перерізу. Точки $${pary[i][0]}$ і $${pary[i][1]}$ спільної грані не мають: відрізок $${pary[i].join('')}$ проходить усередині тіла.`,
    };
  }
}

function podibnyiPereriz(r: Vypadok): TrenZavdannia {
  const [p, q] = r.vybir([[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4], [4, 1]]);
  const s = p + q;
  const plo = r.shans(0.4);
  const k = plo ? r.chyslo(2, 6) * s * s : r.chyslo(2, 9) * s;
  const vid = plo ? (k * p * p) / (s * s) : (k * p) / s;
  const t = p / s;
  const vidn = p === q ? '$M$, $N$ і $K$ — середини ребер $DA$, $DB$ і $DC$' : `на ребрах $DA$, $DB$ і $DC$ позначено точки $M$, $N$ і $K$ так, що $DM : MA = DN : NB = DK : KC = ${p} : ${q}$`;
  return {
    pytannia: `У тетраедрі $DABC$ ${p === q ? 'точки ' : ''}${vidn}. ${plo ? `Площа грані $ABC$ дорівнює $${k}$ см². Знайди площу перерізу` : `Периметр грані $ABC$ дорівнює $${k}$ см. Знайди периметр перерізу`} тетраедра площиною $MNK$.`,
    malunok: mnohohrannyk({ vyd: 'tetraedr', tochky: { M: ['D', 'A', t], N: ['D', 'B', t], K: ['D', 'C', t] }, pereriz: { cherez: ['M', 'N', 'K'] } }),
    vidpovid: vid,
    odynytsi: plo ? 'см²' : 'см',
    pidkazka: `Сторони перерізу лежать у бічних гранях. У грані $DAB$ трикутники $DMN$ і $DAB$ подібні: яку частину $DA$ становить $DM$?`,
    rozviazok:
      `$\\triangle DMN \\sim \\triangle DAB$ з коефіцієнтом $DM : DA = ${p} : ${s}$, так само в інших гранях. Тож кожна сторона перерізу становить $\\frac{${p}}{${s}}$ відповідної сторони трикутника $ABC$. ` +
      (plo ? `Площі подібних трикутників відносяться як квадрати сторін: $${k} \\cdot \\frac{${p * p}}{${s * s}} = ${vid}$ см².` : `Периметр: $${k} \\cdot \\frac{${p}}{${s}} = ${vid}$ см.`),
  };
}

export default {
  rivni: ['аксіоми: на що спираємося', 'де перетинаються площини', 'точка перетину і переріз'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([naShchoSpyraietsia, naShchoSpyraietsia, chyVPloshchyni, chotyryVershyny])(r);
    if (riven === 2) return r.vybir([liniiaPeretynu, deTochkaPeretynu])(r);
    return r.vybir([slidPriamoi, slidPriamoi, neStorona, podibnyiPereriz])(r);
  },
} satisfies Henerator;
