// Перпендикуляр і похилі, проведені з однієї точки до прямої (8 клас), у справжніх пропорціях: AH — перпендикуляр,
// AB і AC — похилі, HB і HC — їхні проєкції на пряму. Похилі — по різні боки від перпендикуляра чи по один бік.
// Похила і її проєкція можуть бути одного кольору; рівні похилі — з рисочками. Невідоме підписуємо «?».
// Повертає SVG-рядок: його вставляють і компонент Pokhyli, і тренажер (поле `malunok`).
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { rozstavyty } from './pidpysy.ts';
import { type P, napys, priamyi, rysky, svgZaVmistom, tochka, vidrizok } from './trykutnyky.ts';

export type VidrizokPokhyloi = 'AH' | 'AB' | 'AC' | 'HB' | 'HC' | 'BC';

export interface PokhyliOpts {
  /** Перпендикуляр AH. */
  h: number;
  /** Проєкції похилих: hb — ліворуч від H, hc — праворуч; з `odynBik` обидві праворуч. Без hc — одна похила. */
  hb: number;
  hc?: number;
  odynBik?: boolean;
  pidpysy?: Partial<Record<VidrizokPokhyloi, string>>;
  /** Букви A, H, B, C. */
  litery?: [string, string, string, string];
  /** Назва прямої, наприклад 'a'. */
  priama?: string;
  /** Похила і її проєкція — одним кольором. */
  kolory?: boolean;
  /** Рисочки на рівних похилих і рівних проєкціях. */
  rivni?: boolean;
  /** Найбільша ширина й висота малюнка. */
  shyryna?: number;
  vysota?: number;
}

export const pokhyli = (o: PokhyliOpts) => pokhyliZPidpysamy(o).svg;
/** Чи всі підписи похилих уміщаються, не лягаючи на лінії: тренажер бере лише такі числа. */
export const pokhyliZruchni = (o: PokhyliOpts) => pokhyliZPidpysamy(o).dobre;

function pokhyliZPidpysamy(o: PokhyliOpts) {
  const [lA, lH, lB, lC] = o.litery ?? ['A', 'H', 'B', 'C'];
  const p = o.pidpysy ?? {};
  const dvi = o.hc !== undefined;
  const hc = o.hc ?? 0;
  // Координати вздовж прямої: H — нуль.
  const [xb, xc] = [o.odynBik ? o.hb : -o.hb, hc];
  const shyr = Math.max(xb, xc, 0) - Math.min(xb, xc, 0);
  // Дуже низький чи дуже високий малюнок трохи вирівнюємо, щоб умістилися підписи.
  const h = Math.max(0.34 * shyr, Math.min(1.7 * shyr, o.h));
  const s = Math.min((o.shyryna ?? 236) / shyr, (o.vysota ?? 150) / h);
  const [A, H, B, C]: P[] = [[0, -h * s], [0, 0], [xb * s, 0], [xc * s, 0]];
  const [x1, x2] = [Math.min(B[0], C[0], 0) - 26, Math.max(B[0], C[0], 0) + 26];
  const [k1, k2] = o.kolory ? [2, 3] : [1, 1];
  let t = vidrizok([x1, 0], [x2, 0], { tovshch: 2 });
  if (o.kolory) t += vidrizok(H, B, { k: k1, tovshch: 5 }) + (dvi && !o.odynBik ? vidrizok(H, C, { k: k2, tovshch: 5 }) : '');
  t += vidrizok(A, B, { k: k1 }) + (dvi ? vidrizok(A, C, { k: k2 }) : '');
  t += vidrizok(A, H, { k: 0 }) + priamyi(H, A, xb > 0 || !dvi ? B : C);
  if (o.rivni && dvi) t += rysky(A, B, 1) + rysky(A, C, 1) + rysky(H, B, 2) + rysky(H, C, 2);

  const kol = (x: string) => (x === '?' ? 4 : undefined);
  const blyzhcha = o.odynBik && dvi;
  const vuzkyi = dvi && !blyzhcha && Math.abs(xb) >= Math.abs(xc) ? C : B;
  // Перпендикуляр підписуємо в ширшій половині, а коли похилі по один бік — з вільного боку. Похилі — назовні від
  // перпендикуляра; ближчу з двох по один бік — там, де є місце.
  const pidpysani = rozstavyty(
    [
      { a: A, b: H, t: p.AH, vid: vuzkyi, obydva: dvi },
      { a: A, b: B, t: p.AB, vid: H, dali: o.rivni ? 4 : 0, obydva: blyzhcha && o.hb < hc },
      ...(dvi ? [{ a: A, b: C, t: p.AC, vid: H, dali: o.rivni ? 4 : 0, obydva: blyzhcha && hc < o.hb }] : []),
    ],
    [[A, H], [A, B], [A, C], [[x1, 0], [x2, 0]]],
    // Смуга над прямою зайнята: підпис похилої чи перпендикуляра там сплутали б з довжиною проєкції.
    [{ x: 0, y: -12, w: 1000, h: 12 }],
  );
  t += pidpysani.s;
  let dobre = pidpysani.dobre;
  // Підпис під прямою стоїть між буквами: для короткого відрізка місця може не вистачити.
  const pid = (q: P, w: P, txt: string) => {
    if (Math.abs(q[0] - w[0]) < txt.length * 8 + 16) dobre = false;
    return napys([(q[0] + w[0]) / 2, 14], txt, { k: kol(txt) });
  };
  // Розмірна лінія під прямою — для відрізків, що накладаються.
  let riad = 0;
  const rozmir = (q: P, w: P, txt: string) => {
    const y = 30 + riad++ * 30;
    const k = txt === '?' ? 4 : 0;
    return (
      vidrizok([q[0], y], [w[0], y], { k, tovshch: 1.6 }) +
      vidrizok([q[0], y - 5], [q[0], y + 5], { k, tovshch: 1.6 }) +
      vidrizok([w[0], y - 5], [w[0], y + 5], { k, tovshch: 1.6 }) +
      napys([(q[0] + w[0]) / 2, y + 13], txt, { k: kol(txt) })
    );
  };
  if (!blyzhcha) {
    if (p.HB) t += pid(H, B, p.HB);
    if (p.HC) t += pid(H, C, p.HC);
    if (p.BC) t += rozmir(B, C, p.BC);
  } else {
    // По один бік: коротша проєкція й відрізок між основами — під прямою, довша проєкція — розмірною лінією.
    const [bl, da] = o.hb < hc ? [B, C] : [C, B];
    const [tb, td] = o.hb < hc ? [p.HB, p.HC] : [p.HC, p.HB];
    if (tb) t += pid(H, bl, tb);
    if (p.BC) t += pid(bl, da, p.BC);
    if (td) t += rozmir(H, da, td);
  }
  const bukva = (q: P, l: string, dx: number, dy: number) => tochka(q) + napys([q[0] + dx, q[1] + dy], l, { k: 0, rozmir: 15, kursyv: true });
  t += bukva(A, lA, 0, -14);
  // Букви біля прямої: підписи відрізків — посередині, букви — під самими точками.
  t += bukva(H, lH, 0, 15) + bukva(B, lB, 0, 15) + (dvi ? bukva(C, lC, 0, 15) : '');
  if (o.priama) t += napys([x2 - 6, -12], o.priama, { k: 0, rozmir: 15, kursyv: true });
  const NAZVY: Record<VidrizokPokhyloi, string> = { AH: lA + lH, AB: lA + lB, AC: lA + lC, HB: lH + lB, HC: lH + lC, BC: lB + lC };
  const klyuchi = Object.keys(NAZVY) as VidrizokPokhyloi[];
  const vidomi = klyuchi.filter((k) => p[k] && p[k] !== '?').map((k) => `${NAZVY[k]} = ${p[k]}`);
  const opys =
    `З точки ${lA} до прямої проведено перпендикуляр ${lA}${lH} і ${dvi ? `похилі ${lA}${lB} та ${lA}${lC} ${o.odynBik ? 'по один бік' : 'по різні боки'} від нього` : `похилу ${lA}${lB}`}` +
    (o.kolory ? '; похила і її проєкція — одного кольору' : '') +
    (vidomi.length ? `; ${vidomi.join(', ')}` : '');
  return { svg: svgZaVmistom(opys, t, [[x1, 0], [x2, 0], A]), dobre };
}
