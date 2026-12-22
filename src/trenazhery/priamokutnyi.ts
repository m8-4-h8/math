// Прямокутний трикутник з висотою, проведеною до гіпотенузи (8 клас): гіпотенуза AB — знизу, прямий кут C — угорі,
// висота CD. Форма справжня: AD і DB — у заданому відношенні, а кут C завжди прямий.
// `vysotaDoHipotenuzy` — один малюнок з підписами («?» — шукане), катетом і його проєкцією одним кольором або з дугами
// рівних кутів; `tryPodibni` — той самий трикутник і два менші, на які його ділить висота, окремо й в одному положенні
// (рівні ролі — однаковий колір: лівий катет, правий катет, гіпотенуза).
// Повертає SVG-рядок: його вставляють і компонент VysotaDoHipotenuzy, і тренажер (поле `malunok`).
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { type P, duga, kontur, napys, pidpysStorony, posunuty, priamyi, mezhi, svg, svgZaVmistom, tochka, tsentr, vidrizok } from './trykutnyky.ts';

/** Відрізки малюнка: частини гіпотенузи, уся гіпотенуза, висота, катети. */
export type VidrizokVysoty = 'AD' | 'DB' | 'AB' | 'CD' | 'AC' | 'BC';
type Pidpysy = Partial<Record<VidrizokVysoty, string>>;

export interface VysotaOpts {
  /** Частини гіпотенузи, на які її ділить висота: задають форму трикутника. */
  ad: number;
  db: number;
  /** Підписи відрізків; '?' — шукане. */
  pidpysy?: Pidpysy;
  /** Букви: кінці гіпотенузи, вершина прямого кута, основа висоти. */
  litery?: [string, string, string, string];
  /** Дуги рівних гострих кутів: одна — ∠A і ∠BCD, дві — ∠B і ∠ACD. */
  dugy?: boolean;
  /** Виділити одним кольором катет і його проєкцію на гіпотенузу. */
  proektsiia?: 'AC' | 'BC';
}

const L = 262; // довжина гіпотенузи на малюнку

/** Частка AD у гіпотенузі: справжня, але така, щоб у меншу частину вмістився підпис. Кут C однаково прямий. */
const chastka = (ad: number, db: number) => Math.min(0.8, Math.max(0.2, ad / (ad + db)));

const pidpysVidrizka = (a: P, b: P, t: string | undefined, vid: P, dali = 0) =>
  t ? pidpysStorony(a, b, t, vid, t === '?' ? 4 : undefined, dali) : '';

export function vysotaDoHipotenuzy(o: VysotaOpts) {
  const [lA, lB, lC, lD] = o.litery ?? ['A', 'B', 'C', 'D'];
  const p = o.pidpysy ?? {};
  const x = chastka(o.ad, o.db);
  const h = L * Math.sqrt(x * (1 - x));
  const [A, B, C, D]: P[] = [[0, h], [L, h], [L * x, 0], [L * x, h]];
  const c = tsentr([A, B, C]);
  const bukva = (q: P, t: string, dx: number, dy: number) => napys([q[0] + dx, q[1] + dy], t, { k: 0, rozmir: 15, kursyv: true });

  let tilo = kontur([A, B, C], 1);
  // Катет і його проєкція — одним кольором поверх контуру.
  if (o.proektsiia === 'AC') tilo += vidrizok(A, C, { k: 3, tovshch: 4 }) + vidrizok(A, D, { k: 3, tovshch: 4 });
  if (o.proektsiia === 'BC') tilo += vidrizok(B, C, { k: 3, tovshch: 4 }) + vidrizok(D, B, { k: 3, tovshch: 4 });
  tilo += vidrizok(C, D, { k: 2, tovshch: 2.5 });
  tilo += priamyi(D, C, x < 0.5 ? B : A);
  if (o.dugy) {
    tilo += duga(A, C, D, { n: 1, k: 3, r: 24 }) + duga(C, D, B, { n: 1, k: 3, r: 24 });
    tilo += duga(B, D, C, { n: 2, k: 4, r: 24 }) + duga(C, A, D, { n: 2, k: 4, r: 30 });
  } else tilo += priamyi(C, A, B);

  tilo += pidpysVidrizka(A, C, p.AC, c) + pidpysVidrizka(C, B, p.BC, c);
  tilo += pidpysVidrizka(A, D, p.AD, c) + pidpysVidrizka(D, B, p.DB, c);
  if (p.CD) {
    // Підпис висоти — у ширшій частині трикутника, нижче середини: там більше місця.
    const u = x < 0.5 ? 1 : -1;
    tilo += napys([D[0] + u * (8 + p.CD.length * 4), h * 0.56], p.CD, { k: p.CD === '?' ? 4 : undefined });
  }
  tilo += tochka(D) + bukva(A, lA, -13, 3) + bukva(B, lB, 13, 3) + bukva(C, lC, 0, -14) + bukva(D, lD, 0, 15);
  if (p.AB) {
    // Уся гіпотенуза — розмірною лінією під малюнком, щоб не сплутати з її частиною.
    const y = h + (p.AD || p.DB ? 36 : 32);
    const k = p.AB === '?' ? 4 : 0;
    tilo += vidrizok([0, y], [L, y], { k, tovshch: 1.6 }) + vidrizok([0, y - 5], [0, y + 5], { k, tovshch: 1.6 }) + vidrizok([L, y - 5], [L, y + 5], { k, tovshch: 1.6 });
    tilo += napys([L / 2, y + 14], p.AB, { k: p.AB === '?' ? 4 : undefined });
  }
  const NAZVY: Record<VidrizokVysoty, string> = { AD: lA + lD, DB: lD + lB, AB: lA + lB, CD: lC + lD, AC: lA + lC, BC: lB + lC };
  const vidomi = (Object.keys(NAZVY) as VidrizokVysoty[]).filter((v) => p[v] && p[v] !== '?').map((v) => `${NAZVY[v]} = ${p[v]}`);
  const opys =
    `Прямокутний трикутник ${lA}${lB}${lC} з прямим кутом ${lC}, проведено висоту ${lC}${lD} до гіпотенузи ${lA}${lB}` +
    (o.proektsiia ? `; одним кольором — катет ${NAZVY[o.proektsiia]} і його проєкція ${NAZVY[o.proektsiia === 'AC' ? 'AD' : 'DB']}` : '') +
    (o.dugy ? `; рівні кути: ${lA} і ${lB}${lC}${lD}, ${lB} і ${lA}${lC}${lD}` : '') +
    (vidomi.length ? `; ${vidomi.join(', ')}` : '');
  return svgZaVmistom(opys, tilo, [A, B, C]);
}

export interface TryPodibniOpts {
  /** Частини гіпотенузи AD і DB (справжні довжини): з них рахуємо й форму, і підписи. */
  ad: number;
  db: number;
  /** Показати довжини сторін (мають бути цілі або короткі десяткові дроби). */
  dovzhyny?: boolean;
  litery?: [string, string, string, string];
}

/** Число для підпису: 7,2; 12. */
const chyslo = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',');

/** Трикутник ABC і менші ACD, CBD окремо; рівні кути — в однакових місцях, сторони з однаковою роллю — одного кольору. */
export function tryPodibni(o: TryPodibniOpts) {
  const [lA, lB, lC, lD] = o.litery ?? ['A', 'B', 'C', 'D'];
  const { ad, db } = o;
  const [ab, cd] = [ad + db, Math.sqrt(ad * db)];
  const [ac, bc] = [Math.sqrt(ab * ad), Math.sqrt(ab * db)];
  const s = Math.min(230 / ab, 215 / (ac + bc));
  // Кожен трикутник: лівий катет, правий катет, гіпотенуза; букви — [ліворуч, праворуч, угорі].
  const maliui = ([l, r, g]: [number, number, number], bukvy: [string, string, string]) => {
    const x = (l * l) / g;
    const v: P[] = [[0, ((l * r) / g) * s], [g * s, ((l * r) / g) * s], [x * s, 0]];
    const c = tsentr(v);
    const d = (t: number) => (o.dovzhyny ? chyslo(t) : undefined);
    const r0 = Math.min(18, (l * r * s) / g / 3);
    let t = kontur(v, 1, true).replace(/stroke="[^"]*"/, 'stroke="none"');
    t += duga(v[0], v[2], v[1], { n: 1, k: 3, r: r0 }) + duga(v[1], v[0], v[2], { n: 2, k: 4, r: r0 }) + priamyi(v[2], v[0], v[1]);
    t += vidrizok(v[0], v[1], { k: 1, tovshch: 3.5 }) + vidrizok(v[0], v[2], { k: 3, tovshch: 3.5 }) + vidrizok(v[2], v[1], { k: 2, tovshch: 3.5 });
    for (const [a, b, dovzh, k] of [[v[0], v[1], g, 1], [v[0], v[2], l, 3], [v[2], v[1], r, 2]] as [P, P, number, number][]) {
      const tekst = d(dovzh);
      if (tekst) t += pidpysStorony(a, b, tekst, c, k);
    }
    t += napys([v[0][0] - 11, v[0][1] + 3], bukvy[0], { k: 0, rozmir: 15, kursyv: true });
    t += napys([v[1][0] + 11, v[1][1] + 3], bukvy[1], { k: 0, rozmir: 15, kursyv: true });
    t += napys([v[2][0], v[2][1] - 13], bukvy[2], { k: 0, rozmir: 15, kursyv: true });
    return { t, m: mezhi(t, v) };
  };
  const velykyi = maliui([ac, bc, ab], [lA, lB, lC]);
  const mali = [maliui([ad, cd, ac], [lA, lC, lD]), maliui([cd, db, bc], [lC, lB, lD])];
  const W = 340;
  const mizh = 18;
  const vys = (m: { y0: number; y1: number }) => m.y1 - m.y0;
  const shyr = (m: { x0: number; x1: number }) => m.x1 - m.x0;
  let tilo = posunuty(velykyi.t, (W - shyr(velykyi.m)) / 2 - velykyi.m.x0, 4 - velykyi.m.y0);
  const y2 = vys(velykyi.m) + 4 + 14;
  const vysMalykh = Math.max(...mali.map(({ m }) => vys(m)));
  let x = (W - shyr(mali[0].m) - shyr(mali[1].m) - mizh) / 2;
  for (const { t, m } of mali) {
    tilo += posunuty(t, x - m.x0, y2 + vysMalykh - vys(m) - m.y0);
    x += shyr(m) + mizh;
  }
  const opys =
    `Три подібні прямокутні трикутники в однаковому положенні: ${lA}${lB}${lC}, ${lA}${lC}${lD} і ${lC}${lB}${lD}. Лівий катет — зелений, правий — помаранчевий, гіпотенуза — синя` +
    (o.dovzhyny
      ? `. Довжини: ${lA}${lC} = ${chyslo(ac)}, ${lB}${lC} = ${chyslo(bc)}, ${lA}${lB} = ${chyslo(ab)}, ${lA}${lD} = ${chyslo(ad)}, ${lC}${lD} = ${chyslo(cd)}, ${lD}${lB} = ${chyslo(db)}`
      : '');
  return svg(W, Math.ceil(y2 + vysMalykh + 4), opys, tilo);
}
