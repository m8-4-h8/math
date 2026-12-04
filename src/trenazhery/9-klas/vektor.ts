// Вектор (Істер, геометрія 9, § 6): скалярні й векторні величини, модуль вектора на клітчастій сітці, колінеарні
// (співнапрямлені й протилежно напрямлені) вектори, рівні вектори (пастки — протилежний вектор і вектор тієї самої
// довжини), рівні вектори в паралелограмі, ромбі, прямокутнику й квадраті, модулі векторів у прямокутнику, твердження.
import { nsd, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { vektorySvg } from '../vektory.ts';

const znak = (r: Vypadok) => (r.shans() ? 1 : -1);
const v = (t: string) => `$\\overrightarrow{${t}}$`;
const vm = (t: string) => `$\\vec{${t}}$`;

/** «праворуч на 3 і вниз на 1» — опис кроку вектора словами. */
function krok(dx: number, dy: number) {
  const ch = [dx > 0 ? `праворуч на ${dx}` : dx < 0 ? `ліворуч на ${-dx}` : '', dy > 0 ? `вгору на ${dy}` : dy < 0 ? `вниз на ${-dy}` : ''];
  return ch.filter(Boolean).join(' і ');
}
/** Малий вектор з НСД координат 1 (щоб кратні були помітні). */
function prostyi(r: Vypadok, maks = 3): [number, number] {
  for (;;) {
    const p = r.chyslo(-maks, maks);
    const q = r.chyslo(-maks, maks);
    if ((p === 0 && q === 0) || nsd(p, q) !== 1) continue;
    return [p, q];
  }
}
/** Два вектори поруч, щоб не накладалися: a — з (0; 0), b — правіше. */
function poruch(r: Vypadok, a: [number, number], b: [number, number]) {
  const xs = Math.max(0, a[0]) + 2 + Math.max(0, -b[0]);
  const ys = r.chyslo(-1, 1);
  return [
    { nazva: 'a', A: [0, 0] as [number, number], B: a, kolir: 1 as const },
    { nazva: 'b', A: [xs, ys] as [number, number], B: [xs + b[0], ys + b[1]] as [number, number], kolir: 2 as const },
  ];
}

// ——— Рівень 1 ———

/** Модуль вектора на сітці: уздовж лінії сітки або піфагорова трійка. */
function modul(r: Vypadok): TrenZavdannia {
  const [p, q, c] = r.vybir<[number, number, number]>([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [0, 0, 0]]);
  let [dx, dy, d] = [p * znak(r), q * znak(r), c];
  if (c === 0) {
    d = r.chyslo(2, 8);
    [dx, dy] = r.shans() ? [d * znak(r), 0] : [0, d * znak(r)];
  }
  const A: [number, number] = [r.chyslo(0, 2), r.chyslo(0, 2)];
  const B: [number, number] = [A[0] + dx, A[1] + dy];
  return {
    malunok: vektorySvg([{ nazva: 'a', A, B, kolir: 1 }], 'Клітчаста сітка, на ній вектор a.'),
    pytannia: `Сторона клітинки дорівнює 1. Знайди модуль вектора ${vm('a')}.`,
    vidpovid: d,
    pidkazka: 'Модуль — це довжина стрілки. Якщо вона йде навскіс, полічи клітинки по горизонталі й по вертикалі: це катети, а стрілка — гіпотенуза.',
    rozviazok:
      dx === 0 || dy === 0
        ? `Стрілка лежить на лінії сітки і йде ${krok(dx, dy)}, тож |a| = ${d}.`
        : `Вектор зсуває ${krok(dx, dy)}: |a| = √(${dx * dx} + ${dy * dy}) = √${d * d} = ${d}.`,
  };
}

const NAPRIAMKY = ['співнапрямлені', 'протилежно напрямлені', 'неколінеарні'];
function napriamok(r: Vypadok): TrenZavdannia {
  const typ = r.vybir([0, 1, 2]);
  for (;;) {
    const a0 = prostyi(r);
    const [ta, tb] = r.vybir([[1, 1], [1, 2], [2, 1], [2, 3], [1, 3]]);
    const a: [number, number] = [a0[0] * ta, a0[1] * ta];
    let b: [number, number] = [a0[0] * tb, a0[1] * tb];
    if (typ === 1) b = [-b[0], -b[1]];
    if (typ === 2) {
      const [e1, e2] = r.vybir([[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1]]);
      b = [b[0] + e1, b[1] + e2];
      if (a[0] * b[1] - a[1] * b[0] === 0 || (b[0] === 0 && b[1] === 0)) continue;
    }
    if (Math.abs(b[0]) > 6 || Math.abs(b[1]) > 6) continue;
    const poiasnennia =
      typ === 2
        ? `Вектор a зсуває ${krok(...a)}, а b — ${krok(...b)}. Кроки не пропорційні, тож стрілки лежать на прямих, що перетинаються: вектори неколінеарні.`
        : `Вектор a зсуває ${krok(...a)}, а b — ${krok(...b)}: стрілки лежать на паралельних прямих (або на одній), тож вектори колінеарні. Напрямок ${typ === 0 ? 'однаковий — співнапрямлені' : 'протилежний — протилежно напрямлені'}.`;
    return {
      malunok: vektorySvg(poruch(r, a, b), 'Клітчаста сітка, на ній вектори a і b.'),
      pytannia: `Які вектори ${vm('a')} і ${vm('b')}?`,
      vidpovid: NAPRIAMKY[typ],
      varianty: NAPRIAMKY,
      pidkazka: 'Колінеарні вектори лежать на паралельних прямих або на одній прямій. Тоді подивись, куди дивляться стрілки.',
      rozviazok: poiasnennia,
    };
  }
}

const SKALIARNI = ['маса кавуна', 'довжина паркану', 'площа кімнати', 'час уроку', 'температура повітря', "об'єм акваріума", 'ціна зошита', 'периметр саду'];
const VEKTORNI = ['швидкість літака', 'сила, з якою тягнуть санки', 'переміщення туриста', 'швидкість течії річки', 'прискорення автомобіля', 'швидкість вітру'];
function velychyna(r: Vypadok): TrenZavdannia {
  const vektorna = r.shans();
  const nazva = r.vybir(vektorna ? VEKTORNI : SKALIARNI);
  return {
    pytannia: `Яка це величина: ${nazva}?`,
    vidpovid: vektorna ? 'векторна' : 'скалярна',
    varianty: ['скалярна', 'векторна'],
    pidkazka: 'Чи досить одного числа, щоб її описати? Чи треба ще знати напрямок?',
    rozviazok: vektorna
      ? `Для величини «${nazva}» важливий ще й напрямок — вона векторна.`
      : `Величину «${nazva}» повністю описує одне число — вона скалярна.`,
  };
}

// ——— Рівень 2 ———

/** Чи рівні вектори (пастки: протилежний, та сама довжина в іншому напрямку, той самий напрямок іншої довжини). */
function rivni(r: Vypadok): TrenZavdannia {
  for (;;) {
    const a = prostyi(r, 4);
    const vyd = r.vybir(['tak', 'tak', 'protylezhnyi', 'dovzhyna', 'napriamok']);
    let b: [number, number] = [...a];
    if (vyd === 'protylezhnyi') b = [-a[0], -a[1]];
    if (vyd === 'dovzhyna') b = r.vybir<[number, number]>([[a[1], a[0]], [-a[1], a[0]], [a[0], -a[1]], [-a[0], a[1]]]);
    if (vyd === 'napriamok') b = [2 * a[0], 2 * a[1]];
    const tak = b[0] === a[0] && b[1] === a[1];
    if (vyd !== 'tak' && tak) continue;
    if (Math.abs(b[0]) > 6 || Math.abs(b[1]) > 6) continue;
    const poiasnennia = tak
      ? 'однаковий напрямок і однакова довжина — вектори рівні, хоч і відкладені від різних точок.'
      : vyd === 'protylezhnyi'
        ? 'довжини однакові, але стрілки дивляться в протилежні боки — вектори не рівні.'
        : vyd === 'dovzhyna'
          ? 'довжини однакові, але напрямки різні — вектори не рівні.'
          : 'напрямок однаковий, але b удвічі довший — вектори не рівні.';
    return {
      malunok: vektorySvg(poruch(r, a, b), 'Клітчаста сітка, на ній вектори a і b.'),
      pytannia: `Чи рівні вектори ${vm('a')} і ${vm('b')}?`,
      vidpovid: tak ? 'так' : 'ні',
      varianty: ['так', 'ні'],
      pidkazka: 'Рівні вектори співнапрямлені й мають однакову довжину. Де вони відкладені — неважливо.',
      rozviazok: `a: ${krok(...a)}; b: ${krok(...b)}. Отже, ${poiasnennia}`,
    };
  }
}

/** Фігури з вершинами P0 P1 P2 P3 (проти годинникової стрілки від лівої нижньої) — пікселі для малюнка. */
const FIHURY: { nazva: string; rid: string; pts: [number, number][] }[] = [
  { nazva: 'паралелограм', rid: 'паралелограма', pts: [[24, 140], [80, 34], [256, 34], [200, 140]] },
  { nazva: 'ромб', rid: 'ромба', pts: [[30, 95], [140, 24], [250, 95], [140, 166]] },
  { nazva: 'прямокутник', rid: 'прямокутника', pts: [[36, 146], [36, 34], [244, 34], [244, 146]] },
  { nazva: 'квадрат', rid: 'квадрата', pts: [[82, 150], [82, 30], [202, 30], [202, 150]] },
];
const BUKVY = [['A', 'B', 'C', 'D'], ['K', 'L', 'M', 'N'], ['M', 'N', 'P', 'K']];

function malunokFihury(pts: [number, number][], bukvy: string[]) {
  const [cx, cy] = [(pts[0][0] + pts[2][0]) / 2, (pts[0][1] + pts[2][1]) / 2];
  let s = `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="var(--ill-1)" fill-opacity="0.08" stroke="var(--ill-ink)" stroke-width="2.2"/>`;
  s += `<line x1="${pts[0][0]}" y1="${pts[0][1]}" x2="${pts[2][0]}" y2="${pts[2][1]}" stroke="var(--ill-muted)" stroke-width="1.6" stroke-dasharray="6 4"/>`;
  s += `<line x1="${pts[1][0]}" y1="${pts[1][1]}" x2="${pts[3][0]}" y2="${pts[3][1]}" stroke="var(--ill-muted)" stroke-width="1.6" stroke-dasharray="6 4"/>`;
  pts.forEach(([x, y], i) => {
    const d = Math.hypot(x - cx, y - cy);
    s += `<text x="${(x + ((x - cx) / d) * 15).toFixed(1)}" y="${(y + ((y - cy) / d) * 15 + 5).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="700" fill="var(--ill-ink)">${bukvy[i]}</text>`;
  });
  s += `<circle cx="${cx}" cy="${cy}" r="3.5" fill="var(--ill-ink)"/><text x="${cx + 8}" y="${cy - 7}" font-size="14" font-weight="700" fill="var(--ill-ink)">O</text>`;
  return `<svg viewBox="0 0 280 180" width="280" height="180" role="img" aria-label="Чотирикутник ${bukvy.join('')} з діагоналями, що перетинаються в точці O.">${s}</svg>`;
}

/** Вектор, рівний даному, у паралелограмі (ромбі, прямокутнику, квадраті). */
function uFihuri(r: Vypadok): TrenZavdannia {
  const f = r.vybir(FIHURY);
  const [p0, p1, p2, p3] = r.vybir(BUKVY);
  const O = 'O';
  // [даний, рівний, інший вектор для варіантів]
  const pary: [string, string, string][] = [
    [p0 + p1, p3 + p2, p1 + p2], [p1 + p2, p0 + p3, p2 + p3], [p0 + O, O + p2, O + p3], [p1 + O, O + p3, p0 + O],
    [p1 + p0, p2 + p3, p0 + p3], [p2 + p1, p3 + p0, p1 + p0], [O + p0, p2 + O, p1 + O], [O + p1, p3 + O, O + p2],
  ];
  const [dano, rivnyi, inshyi] = r.vybir(pary);
  const obernuty = (t: string) => t[1] + t[0];
  const varianty = r.peremishaty([rivnyi, obernuty(rivnyi), obernuty(dano), inshyi]);
  const storona = !dano.includes(O);
  return {
    malunok: malunokFihury(f.pts, [p0, p1, p2, p3]),
    pytannia: `${p0}${p1}${p2}${p3} — ${f.nazva}, O — точка перетину діагоналей. Який вектор дорівнює вектору ${v(dano)}?`,
    vidpovid: rivnyi,
    varianty,
    pidkazka: storona
      ? `Протилежні сторони ${f.rid} паралельні й рівні. Знайди сторону, паралельну ${dano}, і обери напрямок, як у ${v(dano)}.`
      : 'Діагоналі точкою перетину діляться навпіл. Шукай половину тієї самої діагоналі, що йде в тому самому напрямку.',
    rozviazok: storona
      ? `${dano} і ${rivnyi} — протилежні сторони: вони паралельні й рівні, а стрілки ${dano} і ${rivnyi} дивляться в один бік. Вектор ${obernuty(rivnyi)} має протилежний напрямок.`
      : `O — середина діагоналі, тож ${dano} і ${rivnyi} — рівні половини однієї діагоналі, напрямлені в один бік. ${obernuty(rivnyi)} напрямлений протилежно.`,
  };
}

// ——— Рівень 3 ———

/** Модулі векторів у прямокутнику (вправа 6.21): діагональ або відрізок до середини сторони. */
function priamokutnyk(r: Vypadok): TrenZavdannia {
  const [p, q, c] = r.vybir<[number, number, number]>([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15]]);
  const vyd = r.vybir(['diahonal', 'AM', 'DM', 'BM']);
  if (vyd === 'diahonal') {
    const d = r.vybir(['AC', 'CA', 'BD', 'DB']);
    return {
      pytannia: `У прямокутнику ABCD AB = ${p}, BC = ${q}. Знайди модуль вектора ${v(d)}.`,
      vidpovid: c,
      pidkazka: 'Модуль вектора — довжина відрізка. Діагональ прямокутника — гіпотенуза прямокутного трикутника з катетами AB і BC.',
      rozviazok: `|${d}| = ${d} = √(${p * p} + ${q * q}) = √${c * c} = ${c}. Напрямок на модуль не впливає.`,
    };
  }
  if (vyd === 'BM') {
    return {
      pytannia: `У прямокутнику ABCD AB = ${p}, BC = ${2 * q}, M — середина BC. Знайди модуль вектора ${v('MB')}.`,
      vidpovid: q,
      pidkazka: 'M — середина BC, тож MB — половина BC.',
      rozviazok: `|MB| = BC : 2 = ${2 * q} : 2 = ${q}.`,
    };
  }
  const [poch, kut] = vyd === 'AM' ? ['A', 'B'] : ['D', 'C'];
  const nazva = r.shans() ? poch + 'M' : 'M' + poch;
  return {
    pytannia: `У прямокутнику ABCD AB = ${p}, BC = ${2 * q}, M — середина BC. Знайди модуль вектора ${v(nazva)}.`,
    vidpovid: c,
    pidkazka: `Трикутник ${poch}${kut}M прямокутний, кут ${kut} — прямий. Знайди ${kut}M і застосуй теорему Піфагора.`,
    rozviazok: `${kut}M = ${2 * q} : 2 = ${q}, ${poch}${kut} = ${p}. |${nazva}| = √(${p * p} + ${q * q}) = √${c * c} = ${c}.`,
  };
}

const TVERDZHENNIA: [string, boolean, string][] = [
  ['якщо вектори рівні, то їхні модулі рівні', true, 'Рівні вектори мають однакову довжину — так.'],
  ['якщо модулі векторів рівні, то вектори рівні', false, 'Однакова довжина ще не означає однаковий напрямок: вектори можуть бути протилежними — ні.'],
  ['якщо вектори співнапрямлені, то вони рівні', false, 'Співнапрямлені вектори можуть мати різну довжину — ні.'],
  ['якщо вектори рівні, то вони колінеарні', true, 'Рівні вектори співнапрямлені, а отже, колінеарні — так.'],
  ['$\\overrightarrow{AB} = \\overrightarrow{BA}$, якщо точки A і B різні', false, 'Ці вектори мають однакову довжину, але протилежні напрямки — ні.'],
  ['$|\\overrightarrow{AB}| = |\\overrightarrow{BA}|$', true, 'Обидва модулі дорівнюють довжині відрізка AB — так.'],
  ['нульовий вектор колінеарний будь-якому вектору', true, 'Так домовилися: нульовий вектор вважають колінеарним будь-якому — так.'],
  ['протилежно напрямлені вектори колінеарні', true, 'Протилежно напрямлені вектори лежать на паралельних прямих або на одній прямій — так.'],
  ['колінеарні вектори завжди лежать на одній прямій', false, 'Колінеарні вектори можуть лежати й на паралельних прямих — ні.'],
  ['нульовий вектор має напрямок', false, 'Початок і кінець нульового вектора збігаються, напрямку він не має — ні.'],
  ['якщо $\\overrightarrow{AB} = \\overrightarrow{DC}$ і точки A, B, C, D не лежать на одній прямій, то ABCD — паралелограм', true, 'Сторони AB і DC паралельні й рівні — за ознакою ABCD паралелограм — так.'],
  ['в паралелограмі ABCD $\\overrightarrow{AB} = \\overrightarrow{CD}$', false, 'AB і CD паралельні й рівні, але напрямлені протилежно: рівний вектору AB — вектор DC — ні.'],
  ['модуль вектора може бути від\'ємним', false, 'Модуль — це довжина, вона не буває від\'ємною — ні.'],
];
function tverdzhennia(r: Vypadok): TrenZavdannia {
  const [t, tak, chomu] = r.vybir(TVERDZHENNIA);
  return {
    pytannia: `Чи правильне твердження: ${t}?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Пригадай: рівні вектори — співнапрямлені й однакової довжини; колінеарні — на паралельних прямих або на одній прямій.',
    rozviazok: chomu,
  };
}

export default {
  rivni: ['модуль, напрямок, скаляр чи вектор', 'рівні вектори', 'модулі в прямокутнику, твердження'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([modul, napriamok, velychyna])(r);
    if (riven === 2) return r.vybir([rivni, uFihuri, napriamok])(r);
    return r.vybir([priamokutnyk, tverdzhennia, uFihuri, rivni])(r);
  },
} satisfies Henerator;
