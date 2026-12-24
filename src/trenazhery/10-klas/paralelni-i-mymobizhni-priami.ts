// Паралельні й мимобіжні прямі (Істер, геометрія 10, § 2): взаємне розміщення прямих через вершини й середини ребер куба,
// призми, піраміди й тетраедра (розміщення рахуємо за координатами, пояснення — ознака мимобіжних прямих, середня лінія,
// паралельність третій прямій); прямі довкола нас; яким розміщення може бути, а яким ні; скільки ребер мимобіжні з прямою;
// яке твердження правильне. Далі — довжини: відрізок і площина з паралельними прямими, просторовий чотирикутник.
import { type Henerator, type TrenZavdannia, type Vypadok, nsd } from '../dopomoha.ts';
import { TILA, type Mistse, type VydTila, imiaHrani, mnohohrannyk, rebraTila, spilnaHran, tochkyTila, uPloshchyni, vidrizokIPloshchyna } from '../pererizy.ts';
import { PLOSHCHYNY_PAR, type RozmishchenniaPriamykh, type V3, nazva, nul, proektsiia, riz, rozmishchennia, tnazva, tploshchyna, vekt } from '../prostir.ts';

const BUKVY = ['А', 'Б', 'В'];
type Pr = [string, string];
type Tochky = Record<string, V3>;
const ROZM = ['перетинаються', 'паралельні', 'мимобіжні'] as const satisfies RozmishchenniaPriamykh[];

// ——— Рівень 1: як розміщені прямі ———

const TILO = ['tetraedr', 'piramida', 'pryzma', 'kub'] as const;
const vershynyVporiadku = (vyd: VydTila) => Object.keys(TILA[vyd].vershyny);
/** Букви в порядку вершин тіла, середини ребер — в кінці. */
const poriadok = (p: string[], vyd: VydTila) => {
  const V = [...vershynyVporiadku(vyd), 'M', 'N'];
  return [...p].sort((a, b) => V.indexOf(a) - V.indexOf(b));
};
const imia = (p: string[], vyd: VydTila) => poriadok(p, vyd).map(nazva).join('');
const timia = (p: string[], vyd: VydTila) => `$${tploshchyna(poriadok(p, vyd))}$`;
/** Ребра по порядку: нижня основа, верхня, бічні. */
const rebra = (vyd: VydTila) => {
  const de = ([a, b]: Pr) => (a.endsWith('1') ? 1 : b.endsWith('1') ? 2 : 0);
  return rebraTila(vyd).map((e) => poriadok(e, vyd) as Pr).sort((x, y) => de(x) - de(y) || (de(x) === 2 ? x[0].localeCompare(y[0]) : 0));
};
const usiPriami = (vyd: VydTila) => vershynyVporiadku(vyd).flatMap((a, i, V) => V.slice(i + 1).map((b): Pr => [a, b]));

const rozm = (T: Tochky, p: Pr, q: Pr) => rozmishchennia(T[p[0]], T[p[1]], T[q[0]], T[q[1]]);
const naPriamii = (x: V3, a: V3, b: V3) => nul(vekt(riz(b, a), riz(x, a)));
/** На малюнку прямі зливаються: обидві точки однієї прямої майже на другій. */
function zlyvaiutsia(T: Tochky, p: Pr, q: Pr) {
  const [a, b, c, d] = [...p, ...q].map((n) => proektsiia(T[n]));
  const dovzh = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const vid = (x: [number, number]) => Math.abs((b[0] - a[0]) * (x[1] - a[1]) - (b[1] - a[1]) * (x[0] - a[0])) / dovzh;
  return vid(c) < 0.09 && vid(d) < 0.09;
}

/** Чому прямі перетинаються: названа спільна точка або спільна площина грані. */
function chomuPeretynaiutsia(vyd: VydTila, T: Tochky, p: Pr, q: Pr) {
  const spilna = p.find((x) => q.includes(x));
  if (spilna) return `Прямі мають спільну точку $${tnazva(spilna)}$, тож перетинаються.`;
  for (const [l, m] of [[p, q], [q, p]]) {
    const x = l.find((n) => naPriamii(T[n], T[m[0]], T[m[1]]));
    if (x) return `Точка $${tnazva(x)}$ лежить на прямій ${timia(m, vyd)}, тож вона спільна для обох прямих, і вони перетинаються.`;
  }
  const g = spilnaHran(vyd, ...[...p, ...q].map((n) => T[n]));
  return g && `Обидві прямі лежать у площині $${tploshchyna(imiaHrani(g))}$ і не паралельні, тож перетинаються.`;
}

/** Чому прямі паралельні: сторони паралелограма, середня лінія, паралельність третій прямій. `sered` — де стоять середини. */
function chomuParalelni(vyd: VydTila, T: Tochky, sered: Record<string, Pr>, p: Pr, q: Pr) {
  const [mn, v] = p.every((x) => sered[x]) ? [p, q] : q.every((x) => sered[x]) ? [q, p] : [null, p];
  const tretia = 'Дві прямі, паралельні третій, паралельні між собою.';
  if (!mn) {
    const g = spilnaHran(vyd, ...[...p, ...q].map((n) => T[n]));
    if (g) return `Це прямі, на яких лежать протилежні сторони паралелограма $${tploshchyna(imiaHrani(g))}$, тож вони паралельні.`;
    const r = rebra(vyd).find((e) => [p, q].every((x) => rozm(T, e, x) === 'паралельні' && spilnaHran(vyd, ...[...e, ...x].map((n) => T[n]))));
    return r && `${timia(p, vyd)} $\\parallel$ ${timia(r, vyd)} і ${timia(q, vyd)} $\\parallel$ ${timia(r, vyd)}. ${tretia}`;
  }
  const [[a, b], [c, d]] = mn.map((x) => sered[x]);
  const spilna = [a, b].find((x) => x === c || x === d);
  let r: Pr;
  let chomu: string;
  if (spilna) {
    r = [a === spilna ? b : a, c === spilna ? d : c];
    chomu = `$MN$ — середня лінія трикутника $${tploshchyna(imiaHrani([spilna, ...r]))}$`;
  } else {
    const vOdynBik = nul(riz(riz(T[b], T[a]), riz(T[d], T[c])));
    const [c1, d1] = vOdynBik ? [c, d] : [d, c];
    const [r1, r2]: Pr[] = [[a, c1], [b, d1]];
    const ta = (x: Pr) => rozm(T, x, v) === 'збігаються';
    r = ta(r2) || (!ta(r1) && spilnaHran(vyd, ...[...r2, ...v].map((n) => T[n]))) ? r2 : r1;
    chomu = `$M$ і $N$ — середини протилежних сторін паралелограма $${tploshchyna(imiaHrani([a, b, d1, c1]))}$`;
  }
  const persha = `${chomu}, тож $MN \\parallel ${tploshchyna(poriadok(r, vyd))}$.`;
  return rozm(T, r, v) === 'збігаються' ? persha : `${persha} А $${tploshchyna(poriadok(r, vyd))} \\parallel ${tploshchyna(poriadok(v, vyd))}$. ${tretia}`;
}

/**
 * Ознака мимобіжних прямих: площина грані або діагональна площина, у якій лежить одна пряма, і точка, у якій її перетинає
 * друга. Якщо такої площини немає, пояснення було б непереконливим — тоді завдання не беремо.
 */
function chomuMymobizhni(vyd: VydTila, T: Tochky, p: Pr, q: Pr) {
  const diahonalni: string[][] = vyd === 'kub' ? PLOSHCHYNY_PAR.slice(6) : vyd === 'piramida' ? [['S', 'A', 'C'], ['S', 'B', 'D']] : [];
  const plo = (...t: V3[]) => spilnaHran(vyd, ...t) ?? diahonalni.find((g) => t.every((x) => uPloshchyni(x, g.map((v) => T[v]))));
  const k = [[p, q], [q, p]].flatMap(([l, m]) => m.map((x) => ({ l, m, x, g: plo(T[l[0]], T[l[1]], T[x]) }))).find((y) => y.g);
  if (!k) return undefined;
  return `Пряма ${timia(k.l, vyd)} лежить у площині $${tploshchyna(imiaHrani(k.g!))}$, а пряма ${timia(k.m, vyd)} перетинає цю площину в точці $${tnazva(k.x)}$, яка не лежить на ${timia(k.l, vyd)}. За ознакою прямі мимобіжні.`;
}

const chomu = (vyd: VydTila, T: Tochky, sered: Record<string, Pr>, p: Pr, q: Pr) => {
  const ro = rozm(T, p, q);
  return ro === 'перетинаються' ? chomuPeretynaiutsia(vyd, T, p, q) : ro === 'паралельні' ? chomuParalelni(vyd, T, sered, p, q) : ro === 'мимобіжні' ? chomuMymobizhni(vyd, T, p, q) : undefined;
};

/** Середини ребер для умови: «точки M і N — середини ребер AB і CD». */
const proSeredyny = (sered: Record<string, Pr>, vyd: VydTila) => {
  const n = Object.keys(sered);
  if (!n.length) return '';
  const e = n.map((x) => timia(sered[x], vyd));
  return n.length === 1 ? `, точка $${n[0]}$ — середина ребра ${e[0]}` : `, точки $${n[0]}$ і $${n[1]}$ — середини ребер ${e[0]} і ${e[1]}`;
};
const mistsia = (sered: Record<string, Pr>) => Object.fromEntries(Object.entries(sered).map(([n, [a, b]]) => [n, [a, b, 0.5] as Mistse]));

function yakRozmishcheni(r: Vypadok): TrenZavdannia {
  const treba = r.vybir(ROZM);
  for (;;) {
    const vyd = r.vybir(TILO);
    const vydPary = r.vybir(['MN', 'MN', 'MV', 'VV'] as const);
    if (vydPary === 'VV' && vyd === 'kub') continue; // прямі через вершини куба — у тренажері 9 класу
    const reb = rebra(vyd);
    const [e1, e2] = r.peremishaty(reb).slice(0, 2);
    const sered: Record<string, Pr> = vydPary === 'MN' ? { M: e1, N: e2 } : vydPary === 'MV' ? { M: e1 } : {};
    const T = tochkyTila(vyd, mistsia(sered));
    const q = r.vybir(r.shans(0.7) ? reb : usiPriami(vyd));
    const p: Pr = vydPary === 'MN' ? ['M', 'N'] : vydPary === 'MV' ? [r.vybir(vershynyVporiadku(vyd)), 'M'] : r.vybir(reb);
    if (vydPary === 'MV' && e1.includes(p[0])) continue;
    if (rozm(T, p, q) !== treba || zlyvaiutsia(T, p, q) || zlyvaiutsia(T, q, p)) continue;
    const rozviazok = chomu(vyd, T, sered, p, q);
    if (!rozviazok) continue;
    // Спільна буква в назвах — надто легко: лишаємо такі завдання зрідка.
    if (p.some((x) => q.includes(x)) && r.shans(0.7)) continue;
    const [l, m] = r.shans() ? [p, q] : [q, p];
    return {
      pytannia: `${TILA[vyd].umova}${proSeredyny(sered, vyd)}. Яке взаємне розміщення прямих ${timia(l, vyd)} і ${timia(m, vyd)}?`,
      malunok: mnohohrannyk({ vyd, tochky: mistsia(sered), linii: [{ vid: l, k: 4, priama: true }, { vid: m, k: 1, priama: true }] }),
      vidpovid: treba,
      varianty: [...ROZM],
      pidkazka: 'Не вір малюнку. Спитай себе: чи є в прямих спільна точка? А якщо немає — чи лежать вони в одній площині?',
      rozviazok,
    };
  }
}

function yakaZPriamykh(r: Vypadok): TrenZavdannia {
  const treba = r.vybir(['паралельні', 'мимобіжні', 'мимобіжні'] as const);
  for (;;) {
    const vyd = r.vybir(TILO);
    const reb = rebra(vyd);
    const [e1, e2] = r.peremishaty(reb).slice(0, 2);
    const sered = { M: e1, N: e2 };
    const T = tochkyTila(vyd, mistsia(sered));
    const mn: Pr = ['M', 'N'];
    const kandydaty = r.peremishaty(reb).map((e) => [e, rozm(T, mn, e)] as const);
    const tak = kandydaty.find(([, x]) => x === treba);
    // Для мимобіжних решта — прямі, що лежать з MN в одній площині; для паралельних — будь-які непаралельні.
    const ni = kandydaty.filter(([, x]) => x !== treba).slice(0, 3);
    if (!tak || ni.length < 3) continue;
    const poiasn = chomu(vyd, T, sered, mn, tak[0]);
    if (!poiasn) continue;
    return {
      pytannia: `${TILA[vyd].umova}${proSeredyny(sered, vyd)}. Яка з прямих ${treba === 'паралельні' ? 'паралельна прямій' : 'мимобіжна з прямою'} $MN$?`,
      malunok: mnohohrannyk({ vyd, tochky: mistsia(sered), linii: [{ vid: mn, k: 4, priama: true }] }),
      vidpovid: imia(tak[0], vyd),
      varianty: r.peremishaty([tak, ...ni]).map(([e]) => imia(e, vyd)),
      pidkazka: treba === 'паралельні'
        ? 'Знайди трикутник, у якому $MN$ — середня лінія, або паралелограм, у якому $M$ і $N$ — середини протилежних сторін.'
        : 'Для кожної прямої спитай: чи є площина, у якій лежать і вона, і $MN$? У мимобіжних такої площини немає.',
      rozviazok: `${poiasn} ${treba === 'паралельні' ? 'Решта прямих або перетинає $MN$, або мимобіжна з нею.' : 'Кожна з решти прямих лежить з $MN$ в одній площині.'}`,
    };
  }
}

// [що це за прямі, розміщення, пояснення]
const DOVKOLA: [string, (typeof ROZM)[number], string][] = [
  ['Дорога на мосту і залізнична колія під мостом, що йде впоперек', 'мимобіжні', 'Вони на різній висоті, тож спільної точки немає. Напрямки різні, тож і не паралельні.'],
  ['Дві рейки на прямій ділянці колії', 'паралельні', 'Рейки лежать в одній площині й ніде не сходяться.'],
  ['Прямі, по яких передня стіна сходиться зі стелею, а бічна стіна — з підлогою', 'мимобіжні', 'Спільної точки немає, і напрямки різні. Площини, у якій лежали б обидві прямі, не існує.'],
  ['Вертикальний край дверей і вертикальний край вікна на сусідній стіні', 'паралельні', 'Обидва краї паралельні лінії, по якій сходяться ці дві стіни. Дві прямі, паралельні третій, паралельні.'],
  ['Діагоналі прямокутної кришки стола', 'перетинаються', 'Діагоналі прямокутника мають спільну точку — його центр.'],
  ['Слід літака, що летить на південь, і слід другого літака, що летить на захід на кілометр вище', 'мимобіжні', 'Висота різна, тож спільної точки немає, хоча на екрані радара сліди перетинаються. Напрямки різні, тож і не паралельні.'],
  ['Два ліхтарні стовпи, що стоять рівно на площі', 'паралельні', 'Обидва стовпи вертикальні: вони лежать в одній площині й не сходяться.'],
  ['Прямі, на яких лежать два олівці на столі, якщо олівці не паралельні', 'перетинаються', 'Обидві прямі лежать у площині стола. Не паралельні прямі однієї площини перетинаються, хоча самі олівці можуть і не торкатися.'],
  ['Прямі, по яких підлога сходиться з двома сусідніми стінами', 'перетинаються', 'Обидві прямі проходять через кут кімнати.'],
  ['Прямі, по яких та сама стіна сходиться з підлогою і зі стелею', 'паралельні', 'Обидві прямі лежать у площині стіни. Це протилежні сторони прямокутника.'],
  ['Вертикальний ліхтарний стовп і горизонтальний дріт, що проходить осторонь від нього', 'мимобіжні', 'Стовп дроту не торкається, а напрямки в них різні.'],
  ['Щогла вітрильника і прямий край причалу, повз який він пливе', 'мимобіжні', 'Щогла вертикальна, край причалу горизонтальний, і спільної точки в них немає.'],
  ['Протилежні краї сторінки книжки', 'паралельні', 'Сторінка — прямокутник, а його протилежні сторони паралельні.'],
  ['Ніжка стола і довгий край кришки, що починається над цією ніжкою', 'перетинаються', 'Ці прямі сходяться в куті кришки, де закріплено ніжку.'],
  ['Лінія, по якій корінець розгорнутої книжки прилягає до стола, і верхній край сторінки, піднятої над столом', 'перетинаються', 'Верхній край сторінки виходить з корінця, тож має з ним спільну точку.'],
];

function dovkola(r: Vypadok): TrenZavdannia {
  const treba = r.vybir(ROZM);
  const [shcho, vidpovid, poiasn] = r.vybir(DOVKOLA.filter((x) => x[1] === treba));
  return {
    pytannia: `${shcho}. Яке взаємне розміщення цих прямих?`,
    vidpovid,
    varianty: [...ROZM],
    pidkazka: 'Уяви, що прямі продовжили в обидва боки. Чи зустрінуться вони? Чи можна притулити до обох один рівний лист фанери?',
    rozviazok: poiasn,
  };
}

// ——— Рівень 2: що можливо, а що ні ———

type Nabir = 'пер' | 'пар' | 'мим' | 'пер пар' | 'пер мим' | 'пар мим' | 'усі';
const NABORY: Record<Nabir, string> = {
  пер: 'лише перетинаються',
  пар: 'лише паралельні',
  мим: 'лише мимобіжні',
  'пер пар': 'перетинаються або паралельні',
  'пер мим': 'перетинаються або мимобіжні',
  'пар мим': 'паралельні або мимобіжні',
  усі: 'будь-яким із трьох способів',
};
// [умова, про які прямі питаємо, відповідь, пояснення]
const MOZHLYVO: [string, string, Nabir, string][] = [
  ['Прямі $a$ і $b$ паралельні. Пряма $c$ перетинає пряму $a$ і не збігається з нею', '$b$ і $c$', 'пер мим', 'Якщо $c$ лежить у площині прямих $a$ і $b$, то перетинає й $b$, а якщо не лежить, то мимобіжна з $b$. Паралельною $b$ вона бути не може: тоді була б паралельна й $a$.'],
  ['Прямі $a$ і $b$ мимобіжні. Пряма $c$ паралельна прямій $a$', '$b$ і $c$', 'пер мим', 'Через точку прямої $b$ можна провести пряму, паралельну $a$, — вона перетинає $b$. Решта таких прямих мимобіжні з $b$. А якби $c$ була паралельна $b$, то й $a$ була б паралельна $b$.'],
  ['Прямі $a$ і $b$ перетинаються. Пряма $c$ паралельна прямій $a$', '$b$ і $c$', 'пер мим', 'У площині прямих $a$ і $b$ пряма $c$ перетинає $b$, а поза цією площиною — мимобіжна з $b$. Паралельною $b$ вона бути не може: тоді $a$ і $b$ були б паралельні.'],
  ['Кожна з різних прямих $a$ і $b$ паралельна прямій $c$', '$a$ і $b$', 'пар', 'Дві прямі, паралельні третій, паралельні між собою.'],
  ['Кожна з різних прямих $a$ і $b$ перетинає пряму $c$', '$a$ і $b$', 'усі', 'Подивись на куб і пряму $AB$: її перетинають паралельні $AD$ і $BC$, прямі $AD$ і $AA_1$, що перетинаються, і мимобіжні $AD$ і $BB_1$.'],
  ['Кожна з різних прямих $a$ і $b$ мимобіжна з прямою $c$', '$a$ і $b$', 'усі', 'Подивись на куб і пряму $AB$: з нею мимобіжні паралельні $CC_1$ і $DD_1$, прямі $CC_1$ і $B_1C_1$, що перетинаються, і мимобіжні $CC_1$ і $A_1D_1$.'],
  ['Прямі $a$ і $b$ не мають спільних точок', '$a$ і $b$', 'пар мим', 'Спільної точки немає, тож прямі не перетинаються. Якщо вони лежать в одній площині, то паралельні, якщо ні — мимобіжні.'],
  ['Різні прямі $a$ і $b$ лежать в одній площині', '$a$ і $b$', 'пер пар', 'В одній площині прямі або перетинаються, або паралельні. Мимобіжні прямі в одній площині не лежать.'],
  ['Не існує площини, у якій лежали б обидві прямі $a$ і $b$', '$a$ і $b$', 'мим', 'Це і є означення мимобіжних прямих.'],
  ['Пряма $a$ лежить у площині $\\alpha$, а пряма $b$ перетинає $\\alpha$ в точці, що не лежить на $a$', '$a$ і $b$', 'мим', 'Це ознака мимобіжних прямих.'],
  ['Пряма $a$ лежить у площині $\\alpha$, а пряма $b$ перетинає $\\alpha$', '$a$ і $b$', 'пер мим', 'Якщо точка перетину лежить на $a$, прямі перетинаються, а якщо ні — мимобіжні. Паралельними вони не будуть: пряма, паралельна $a$, площину $\\alpha$ не перетинає.'],
  ['Прямі $a$ і $b$ лежать у різних площинах: $a$ — в $\\alpha$, $b$ — у $\\beta$', '$a$ і $b$', 'усі', 'Різні площини ще нічого не означають. Візьми дві грані куба $ABCD$ і $ABB_1A_1$: $CD$ і $A_1B_1$ паралельні, $AD$ і $AA_1$ перетинаються, а $AD$ і $BB_1$ мимобіжні.'],
  ['Кожна з різних прямих $a$ і $b$ перетинає пряму $c$ під прямим кутом', '$a$ і $b$', 'усі', 'Подивись на куб і пряму $AB$: під прямим кутом її перетинають паралельні $AD$ і $BC$, прямі $AD$ і $AA_1$, що перетинаються, і мимобіжні $AD$ і $BB_1$.'],
  ['Прямі $a$ і $b$ мають рівно одну спільну точку', '$a$ і $b$', 'пер', 'Одна спільна точка — це і є точка перетину.'],
];

function mozhlyvo(r: Vypadok): TrenZavdannia {
  const [umova, pro, nabir, poiasn] = r.vybir(MOZHLYVO);
  const inshi = r.peremishaty((Object.keys(NABORY) as Nabir[]).filter((x) => x !== nabir)).slice(0, 3);
  return {
    pytannia: `${umova}. Як можуть бути розміщені прямі ${pro}?`,
    vidpovid: NABORY[nabir],
    varianty: r.peremishaty([nabir, ...inshi]).map((x) => NABORY[x]),
    pidkazka: 'Покажи прямі олівцями на столі, а потім підніми один. Перевір по черзі: чи можуть вони перетинатися, бути паралельними, мимобіжними?',
    rozviazok: `${poiasn} Відповідь: ${NABORY[nabir]}.`,
  };
}

const RODOVYI: Record<(typeof TILO)[number], string> = { tetraedr: 'тетраедра', piramida: 'піраміди', pryzma: 'призми', kub: 'куба' };

function skilkyMymobizhnykh(r: Vypadok): TrenZavdannia {
  for (;;) {
    const vyd = r.vybir(TILO);
    const reb = rebra(vyd);
    const [e1, e2] = r.peremishaty(reb).slice(0, 2);
    const chastka = () => r.vybir([0.35, 0.45, 0.55, 0.65]);
    const tochky: Record<string, Mistse> = { M: [...e1, chastka()], N: [...e2, chastka()] };
    const T = tochkyTila(vyd, tochky);
    // Якщо MN паралельна ребру, мимобіжних ребер менше, а з тексту умови цього не видно: такі випадки відкидаємо й кажемо про це.
    if (reb.some((e) => rozm(T, ['M', 'N'], e) === 'паралельні')) continue;
    const mymob = reb.filter((e) => rozm(T, ['M', 'N'], e) === 'мимобіжні');
    const razom = reb.filter((e) => !mymob.includes(e));
    if (mymob.length < 2) continue;
    const spysok = (x: Pr[]) => x.map((e) => timia(e, vyd)).join(', ');
    return {
      pytannia: `${TILA[vyd].umova}, точка $M$ лежить на ребрі ${timia(e1, vyd)}, точка $N$ — на ребрі ${timia(e2, vyd)}. Пряма $MN$ не паралельна жодному ребру. Скільки ребер ${RODOVYI[vyd]} лежать на прямих, мимобіжних з прямою $MN$?`,
      malunok: mnohohrannyk({ vyd, tochky, linii: [{ vid: ['M', 'N'], k: 4, priama: true }] }),
      vidpovid: mymob.length,
      pidkazka: `Усього в ${RODOVYI[vyd]} $${reb.length}$ ребер. Відкинь ті, що лежать з прямою $MN$ в одній площині: проходять через $M$ чи $N$ або лежать з $MN$ в одній грані.`,
      rozviazok: `В одній площині з $MN$ лежать ребра ${spysok(razom)}: разом їх $${razom.length}$. Решта $${reb.length} - ${razom.length} = ${mymob.length}$ мимобіжні з $MN$: ${spysok(mymob)}.`,
    };
  }
}

const PRAVDA = [
  'дві прямі, паралельні третій, паралельні між собою',
  'через точку поза прямою проходить єдина пряма, паралельна даній',
  'якщо площина перетинає одну з двох паралельних прямих, то перетинає й другу',
  'мимобіжні прямі не мають спільних точок',
  'через дві паралельні прямі проходить єдина площина',
  'дві прямі, що перетинаються, лежать в одній площині',
];
// [хибне твердження, чому]
const NEPRAVDA: [string, string][] = [
  ['дві прямі, що не перетинаються, паралельні', 'такі прямі можуть бути й мимобіжними'],
  ['дві прямі, мимобіжні з третьою, мимобіжні між собою', 'у кубі $AB$ і $DC$ мимобіжні з $A_1D_1$, але паралельні між собою'],
  ['дві прямі, що лежать у різних площинах, мимобіжні', 'у кубі $AB$ і $A_1B_1$ лежать у площинах двох основ, але паралельні'],
  ['якщо пряма перетинає одну з двох паралельних прямих, то перетинає й другу', 'у кубі $AA_1$ перетинає $AB$, але мимобіжна з паралельною їй $DC$'],
  ['через точку поза прямою проходить єдина пряма, мимобіжна з нею', 'таких прямих безліч'],
  ['дві прямі, що перетинають третю, лежать в одній площині', 'у кубі $AD$ і $BB_1$ перетинають $AB$, але мимобіжні'],
  ['дві непаралельні прямі завжди перетинаються', 'вони можуть бути мимобіжними'],
  ['через будь-які дві прямі можна провести площину', 'через мимобіжні прямі площину не провести'],
  ['дві прямі, перпендикулярні до третьої, паралельні', 'у кубі $AD$ і $AA_1$ перпендикулярні до $AB$, але перетинаються'],
];

function yakeTverdzhennia(r: Vypadok): TrenZavdannia {
  const khybne = r.shans(0.4);
  const p = r.peremishaty(PRAVDA).slice(0, khybne ? 2 : 1);
  const n = r.peremishaty(NEPRAVDA).slice(0, khybne ? 1 : 2);
  const spysok = r.peremishaty([...p.map((t) => ({ t, chomu: '' })), ...n.map(([t, x]) => ({ t, chomu: x }))]);
  const i = spysok.findIndex((x) => Boolean(x.chomu) === khybne);
  const chomuNi = spysok.flatMap((x, j) => (x.chomu ? [`Твердження ${BUKVY[j]} хибне: ${x.chomu}.`] : []));
  return {
    pytannia: `Яке з тверджень про прямі у просторі ${khybne ? 'хибне' : 'правильне'}? ${spysok.map((x, j) => `${BUKVY[j]}) ${x.t}`).join('; ')}.`,
    vidpovid: BUKVY[i],
    varianty: BUKVY,
    pidkazka: 'Шукай приклад проти кожного твердження серед ребер куба. Один такий приклад — і твердження хибне.',
    rozviazok: `${chomuNi.join(' ')} ${khybne ? 'Решта тверджень правильні.' : `Правильне — ${BUKVY[i]}.`}`,
  };
}

// ——— Рівень 3: відрізок і площина, просторовий чотирикутник ———

const VIDN: [number, number][] = [[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4], [4, 1], [3, 4], [4, 3]];

function kinetsNaPloshchyni(r: Vypadok): TrenZavdannia {
  const [p, q] = r.vybir(VIDN);
  const s = p + q;
  const k = r.chyslo(2, s > 5 ? 4 : 6);
  const [cc, bb] = [k * p, k * s];
  const vyd = r.vybir(['CC', 'CC', 'BB', 'dovzhyny', 'naPloshchyni'] as const);
  const odnaPriama = 'Площина паралельних прямих перетинає $\\alpha$ по прямій, тож точки $A$, $C_1$ і $B_1$ лежать на одній прямій.';
  const seredyna = p === 1 && q === 1;
  const vidnoshennia = seredyna ? '$C$ — середина відрізка $AB$' : `$AC : CB = ${p} : ${q}$`;
  const pochatok = 'Кінець $A$ відрізка $AB$ лежить у площині $\\alpha$, точка $C$ — на цьому відрізку. Через $B$ і $C$ проведено паралельні прямі, що перетинають $\\alpha$ в точках $B_1$ і $C_1$.';
  const podibni = `$\\triangle ACC_1 \\sim \\triangle ABB_1$`;
  const pidkazka = 'Точки $A$, $C_1$ і $B_1$ лежать на одній прямій. Знайди два подібні трикутники зі спільною вершиною $A$. Яку частину $AB$ становить $AC$?';
  const mal = (pid: Record<string, string>) => vidrizokIPloshchyna({ a: 0, b: 1, t: p / s, pidpysy: pid });
  if (vyd === 'naPloshchyni') {
    const shukatyCB = r.shans();
    return {
      pytannia: `${pochatok} Відомо, що ${vidnoshennia}, $AC_1 = ${k * p}$ см. Знайди $${shukatyCB ? 'C_1B_1' : 'AB_1'}$.`,
      malunok: mal({}),
      vidpovid: shukatyCB ? k * q : k * s,
      odynytsi: 'см',
      pidkazka: 'Точки $A$, $C_1$ і $B_1$ лежать на одній прямій. Згадай теорему про пропорційні відрізки (теорему Фалеса).',
      rozviazok: `${odnaPriama} Прямі $CC_1$ і $BB_1$ паралельні, тож $AC_1 : C_1B_1 = AC : CB = ${p} : ${q}$ і $C_1B_1 = ${k * q}$ см.${shukatyCB ? '' : ` Тоді $AB_1 = ${k * p} + ${k * q} = ${k * s}$ см.`}`,
    };
  }
  if (vyd === 'dovzhyny') {
    const j = r.chyslo(2, 4);
    const [ab, ac] = [s * j, p * j];
    return {
      pytannia: `${pochatok} Відомо, що $AB = ${ab}$ см, $AC = ${ac}$ см, $BB_1 = ${bb}$ см. Знайди $CC_1$.`,
      malunok: mal({ B: `${bb} см`, C: '?' }),
      vidpovid: cc,
      odynytsi: 'см',
      pidkazka,
      rozviazok: `${odnaPriama} ${podibni}, тож $CC_1 : BB_1 = AC : AB = ${ac} : ${ab} = ${p} : ${s}$. Отже, $CC_1 = ${bb} \\cdot \\frac{${p}}{${s}} = ${cc}$ см.`,
    };
  }
  return {
    pytannia: `${pochatok} Відомо, що ${vidnoshennia}, $${vyd === 'CC' ? 'BB_1' : 'CC_1'} = ${vyd === 'CC' ? bb : cc}$ см. Знайди $${vyd === 'CC' ? 'CC_1' : 'BB_1'}$.`,
    malunok: mal(vyd === 'CC' ? { B: `${bb} см`, C: '?' } : { B: '?', C: `${cc} см` }),
    vidpovid: vyd === 'CC' ? cc : bb,
    odynytsi: 'см',
    pidkazka,
    rozviazok:
      `${odnaPriama} ${podibni}, тож $CC_1 : BB_1 = AC : AB = ${p} : ${s}$. ` +
      (vyd === 'CC' ? `Отже, $CC_1 = ${bb} \\cdot \\frac{${p}}{${s}} = ${cc}$ см.` : `Отже, $BB_1 = ${cc} \\cdot \\frac{${s}}{${p}} = ${bb}$ см.`),
  };
}

function obydvaKintsi(r: Vypadok): TrenZavdannia {
  const rizni = r.shans(0.45);
  for (;;) {
    const [a, b] = [r.chyslo(2, 24), r.chyslo(2, 24)];
    if ((a + b) % 2 || Math.abs(a - b) < 2 || Math.max(a, b) > 4 * Math.min(a, b)) continue;
    const zvychaina = `Через кінці відрізка $AB$ і його середину $C$ проведено паралельні прямі, що перетинають площину $\\alpha$ в точках $A_1$, $B_1$ і $C_1$. `;
    if (rizni) {
      const c = Math.abs(a - b) / 2;
      const [bilshyi, menshyi] = [Math.max(a, b), Math.min(a, b)];
      return {
        pytannia: `Точки $A$ і $B$ лежать по різні боки від площини $\\alpha$. ${zvychaina}Знайди $CC_1$, якщо $AA_1 = ${a}$ см, $BB_1 = ${b}$ см.`,
        malunok: vidrizokIPloshchyna({ a, b: -b, pidpysy: { A: `${a} см`, B: `${b} см`, C: '?' } }),
        vidpovid: c,
        odynytsi: 'см',
        pidkazka: 'Проведи $A_1B$. Пряма $CC_1$ перетинає її в точці $K$. Знайди $CK$ у трикутнику $AA_1B$ і $KC_1$ у трикутнику $A_1BB_1$.',
        rozviazok:
          `Нехай пряма $CC_1$ перетинає $A_1B$ в точці $K$. $CK$ — середня лінія $\\triangle AA_1B$: $CK = ${a} : 2 = ${tsile(a / 2)}$ см. $C_1K$ — середня лінія $\\triangle A_1BB_1$: $C_1K = ${b} : 2 = ${tsile(b / 2)}$ см. ` +
          `Кінці по різні боки від площини, тож $CC_1$ — різниця: $CC_1 = \\frac{${bilshyi} - ${menshyi}}{2} = ${c}$ см.`,
      };
    }
    const c = (a + b) / 2;
    const shukatyC = r.shans(0.7);
    return {
      pytannia: `Відрізок $AB$ не перетинає площину $\\alpha$. ${zvychaina}Знайди $${shukatyC ? 'CC_1' : 'BB_1'}$, якщо $AA_1 = ${a}$ см, $${shukatyC ? 'BB_1' : 'CC_1'} = ${shukatyC ? b : c}$ см.`,
      malunok: vidrizokIPloshchyna({ a, b, pidpysy: shukatyC ? { A: `${a} см`, B: `${b} см`, C: '?' } : { A: `${a} см`, B: '?', C: `${c} см` } }),
      vidpovid: shukatyC ? c : b,
      odynytsi: 'см',
      pidkazka: 'Прямі $AA_1$, $BB_1$ і $CC_1$ лежать в одній площині. Яка фігура $AA_1B_1B$ і чим для неї є $CC_1$?',
      rozviazok:
        `$AA_1 \\parallel BB_1$, тож $AA_1B_1B$ — трапеція, а $CC_1$ — її середня лінія. ` +
        (shukatyC ? `$CC_1 = \\frac{${a} + ${b}}{2} = ${c}$ см.` : `$\\frac{${a} + BB_1}{2} = ${c}$, тож $BB_1 = 2 \\cdot ${c} - ${a} = ${b}$ см.`),
    };
  }
}
/** Ціле або з половиною — для формули. */
function tsile(x: number) {
  return Number.isInteger(x) ? `${x}` : `${Math.floor(x)}{,}5`;
}

function prostorovyi(r: Vypadok): TrenZavdannia {
  const [ac, bd] = [r.chyslo(4, 24), r.chyslo(4, 24)];
  const vyd = r.vybir(['P', 'P', 'diahonal', 'rivni'] as const);
  const tochky: Record<string, Mistse> = { M: ['A', 'B', 0.5], N: ['B', 'C', 0.5], K: ['C', 'D', 0.5], P: ['D', 'A', 0.5] };
  const storony: Pr[] = [['M', 'N'], ['N', 'K'], ['K', 'P'], ['P', 'M']];
  // Без чисел: підпис діагоналі AC стояв би поруч зі стороною MN, і їх легко сплутати.
  const malunok = mnohohrannyk({ vyd: 'tetraedr', tochky, linii: storony.map((vid) => ({ vid, k: 4 })) });
  const umova = 'Точки $A$, $B$, $C$ і $D$ не лежать в одній площині. $M$, $N$, $K$ і $P$ — середини відрізків $AB$, $BC$, $CD$ і $DA$.';
  const chomuP = '$MN$ і $PK$ — середні лінії трикутників $ABC$ і $ADC$, тож обидві паралельні $AC$ і вдвічі коротші за неї. Так само $NK$ і $MP$ удвічі коротші за $BD$. Отже, $MNKP$ — паралелограм';
  const pidkazka = 'У трикутнику $ABC$ відрізок $MN$ — середня лінія. А в яких трикутниках лежать інші сторони чотирикутника $MNKP$?';
  if (vyd === 'rivni') {
    return {
      pytannia: `Усі ребра тетраедра $DABC$ дорівнюють по $${ac}$ см. $M$, $N$, $K$ і $P$ — середини ребер $AB$, $BC$, $CD$ і $DA$. Знайди периметр чотирикутника $MNKP$.`,
      malunok,
      vidpovid: 2 * ac,
      odynytsi: 'см',
      pidkazka,
      rozviazok: `Кожна сторона $MNKP$ — середня лінія грані, тож дорівнює половині ребра. Периметр: $4 \\cdot \\frac{${ac}}{2} = ${2 * ac}$ см.`,
    };
  }
  if (vyd === 'diahonal') {
    const vidoma = r.vybir(['AC', 'BD'] as const);
    const [z, sh] = vidoma === 'AC' ? [ac, bd] : [bd, ac];
    const insha = vidoma === 'AC' ? 'BD' : 'AC';
    return {
      pytannia: `${umova} Периметр чотирикутника $MNKP$ дорівнює $${ac + bd}$ см, $${vidoma} = ${z}$ см. Знайди $${insha}$.`,
      malunok,
      vidpovid: sh,
      odynytsi: 'см',
      pidkazka,
      rozviazok: `${chomuP}, і його периметр дорівнює $AC + BD$. Тоді $${insha} = ${ac + bd} - ${z} = ${sh}$ см.`,
    };
  }
  return {
    pytannia: `${umova} $AC = ${ac}$ см, $BD = ${bd}$ см. Знайди периметр чотирикутника $MNKP$.`,
    malunok,
    vidpovid: ac + bd,
    odynytsi: 'см',
    pidkazka,
    rozviazok: `${chomuP}, і його периметр $2 \\cdot (\\frac{${ac}}{2} + \\frac{${bd}}{2}) = ${ac} + ${bd} = ${ac + bd}$ см.`,
  };
}

function cherezTretiu(r: Vypadok): TrenZavdannia {
  const [p, q] = r.vybir(VIDN);
  const s = p + q;
  const k = r.chyslo(2, s > 5 ? 4 : 7);
  const [cd, mn] = [k * s, k * p];
  const shukatyMN = r.shans(0.65);
  const t = p / s;
  const g = nsd(p, s);
  return {
    pytannia: `${TILA.piramida.umova}. ${p === q ? 'Точки $M$ і $N$ — середини ребер $SA$ і $SB$' : `Точки $M$ і $N$ лежать на ребрах $SA$ і $SB$, $SM : MA = SN : NB = ${p} : ${q}$`}. Знайди $${shukatyMN ? 'MN' : 'CD'}$, якщо $${shukatyMN ? 'CD' : 'MN'} = ${shukatyMN ? cd : mn}$ см.`,
    malunok: mnohohrannyk({ vyd: 'piramida', tochky: { M: ['S', 'A', t], N: ['S', 'B', t] }, linii: [{ vid: ['M', 'N'], k: 4 }, { vid: ['C', 'D'], k: 1 }] }),
    vidpovid: shukatyMN ? mn : cd,
    odynytsi: 'см',
    pidkazka: 'Прямі $MN$ і $CD$ порівняй через третю пряму — $AB$. Чим є $AB$ для $CD$ і для $MN$?',
    rozviazok:
      `$ABCD$ — паралелограм, тож $AB = CD$. $\\triangle SMN \\sim \\triangle SAB$ з коефіцієнтом $SM : SA = ${p / g} : ${s / g}$, тож ` +
      (shukatyMN ? `$MN = ${cd} \\cdot \\frac{${p}}{${s}} = ${mn}$ см.` : `$CD = AB = ${mn} \\cdot \\frac{${s}}{${p}} = ${cd}$ см.`),
  };
}

export default {
  rivni: ['перетинаються, паралельні чи мимобіжні', 'що можливо, а що ні', 'відрізки й паралельні прямі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([yakRozmishcheni, yakRozmishcheni, yakaZPriamykh, dovkola])(r);
    if (riven === 2) return r.vybir([mozhlyvo, skilkyMymobizhnykh, yakeTverdzhennia])(r);
    return r.vybir([kinetsNaPloshchyni, kinetsNaPloshchyni, obydvaKintsi, obydvaKintsi, prostorovyi, cherezTretiu])(r);
  },
} satisfies Henerator;
