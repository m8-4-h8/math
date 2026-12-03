// Синус, косинус, тангенс кутів від 0° до 180° (Істер, геометрія 9, § 2): знак за чвертю одиничного півкола, табличні
// значення (раціональні — числом, з коренями — буквою варіанта), формули 180° − α і 90° − α, чи існує кут із даним
// синусом чи косинусом, кут за табличним значенням, вирази з табличними значеннями й квадратами, основна тотожність
// sin²α + cos²α = 1 (знайти другу функцію за першою з урахуванням знака тупого кута), тотожності з 90° − α і 180° − α.
import { ch, des, nsd, zVelykoi, rivnyiDrib, tvidpovidDrib, vidpovidDrib, zrazok, ZRAZKY, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';

type Kod = '0' | 'h' | 'r2' | 'r3' | '1' | 't' | 's3' | 'x'; // ½, √2/2, √3/2, 1, √3/3, √3, «не існує»
interface Zn {
  k: Kod;
  z: 1 | -1;
}
const F = ['sin', 'cos', 'tg'] as const;
type Fn = (typeof F)[number];
const TEXF: Record<Fn, string> = { sin: '\\sin', cos: '\\cos', tg: '\\tg' };
const zn = (k: Kod, z: 1 | -1 = 1): Zn => ({ k, z });
// sin, cos, tg табличних кутів.
const TABL: Record<number, [Zn, Zn, Zn]> = {
  0: [zn('0'), zn('1'), zn('0')],
  30: [zn('h'), zn('r3'), zn('t')],
  45: [zn('r2'), zn('r2'), zn('1')],
  60: [zn('r3'), zn('h'), zn('s3')],
  90: [zn('1'), zn('0'), zn('x')],
  120: [zn('r3'), zn('h', -1), zn('s3', -1)],
  135: [zn('r2'), zn('r2', -1), zn('1', -1)],
  150: [zn('h'), zn('r3', -1), zn('t', -1)],
  180: [zn('0'), zn('1', -1), zn('0')],
};
const KUTY = [0, 30, 45, 60, 90, 120, 135, 150, 180];
const TEX: Record<Kod, string> = { '0': '0', h: '\\frac{1}{2}', r2: '\\frac{\\sqrt{2}}{2}', r3: '\\frac{\\sqrt{3}}{2}', '1': '1', t: '\\frac{\\sqrt{3}}{3}', s3: '\\sqrt{3}', x: '\\text{не існує}' };
const KV: Partial<Record<Kod, [number, number]>> = { '0': [0, 1], h: [1, 4], r2: [1, 2], r3: [3, 4], '1': [1, 1], t: [1, 3], s3: [3, 1] };
const RAC: Partial<Record<Kod, [number, number]>> = { '0': [0, 1], h: [1, 2], '1': [1, 1] };

const tex = (v: Zn) => (v.z < 0 && v.k !== '0' ? '-' : '') + TEX[v.k];
const znach = (f: Fn, kut: number) => TABL[kut][F.indexOf(f)];
const tf = (f: Fn, kut: number) => `${TEXF[f]} ${kut}°`;
const LITERY = ['А', 'Б', 'В', 'Г'];

/** Дріб [n, d] у нескоротному вигляді зі знаком у чисельнику. */
function dr(n: number, d: number): [number, number] {
  const k = nsd(Math.abs(n), Math.abs(d)) * (d < 0 ? -1 : 1) || 1;
  return [n / k, d / k];
}
const suma = (a: [number, number], b: [number, number]) => dr(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);

/** Відповідь-дріб: будь-який рівний запис, зокрема десятковий. */
function vidpovidDr([n, d]: [number, number]) {
  const vidpovid = vidpovidDrib(n, d).slice(0, 1);
  const perevirka = rivnyiDrib(n, d);
  return { vidpovid, pokaz: `$${tvidpovidDrib(n, d, false)}$`, perevirka };
}

// ——— Рівень 1 ———

/** Знак синуса, косинуса чи тангенса кута від 0° до 180°. */
function znakFunktsii(r: Vypadok): TrenZavdannia {
  for (;;) {
    const f = r.vybir(F);
    const kut = r.shans(0.2) ? r.vybir([0, 90, 180]) : r.krim(1, 179, [90]);
    if (f === 'tg' && kut === 90) continue;
    const x = Math.cos((kut * Math.PI) / 180);
    const y = Math.sin((kut * Math.PI) / 180);
    const v = f === 'sin' ? y : f === 'cos' ? x : y / x;
    const vidpovid = Math.abs(v) < 1e-9 ? 'дорівнює 0' : v > 0 ? 'додатний' : "від'ємний";
    const de =
      kut === 0 ? 'Куту 0° відповідає точка (1; 0)' : kut === 90 ? 'Куту 90° відповідає точка (0; 1)' : kut === 180 ? 'Куту 180° відповідає точка (−1; 0)' : kut < 90 ? `Кут ${kut}° гострий: точка півкола праворуч від осі y, x > 0, y > 0` : `Кут ${kut}° тупий: точка півкола ліворуч від осі y, x < 0, y > 0`;
    return {
      pytannia: `Який знак має ${f} ${kut}°?`,
      vidpovid,
      varianty: ['додатний', "від'ємний", 'дорівнює 0'],
      pidkazka: 'На одиничному півколі cos α — абсциса точки, sin α — ордината, tg α = sin α : cos α. Тупий кут — точка ліворуч від осі y.',
      rozviazok: `${de}. ${f === 'sin' ? 'sin — ордината y' : f === 'cos' ? 'cos — абсциса x' : 'tg = y : x'}, тож ${f} ${kut}° ${vidpovid === 'дорівнює 0' ? '= 0' : vidpovid === 'додатний' ? '> 0' : '< 0'}.`,
    };
  }
}

/** Табличне значення: раціональне вводимо числом, з коренем чи «не існує» — обираємо варіант. */
function tablychne(r: Vypadok): TrenZavdannia {
  const f = r.vybir(F);
  const kut = r.vybir(KUTY);
  const v = znach(f, kut);
  const sposterezhennia =
    kut === 180
      ? 'куту 180° відповідає точка (−1; 0): cos 180° = −1, sin 180° = 0, tg 180° = 0 : (−1)'
      : kut > 90
        ? `${f} ${kut}° = ${f}(180° − ${180 - kut}°) = ${f === 'sin' ? '' : '−'}${f} ${180 - kut}°`
        : `за таблицею ${f} ${kut}°`;
  const pidkazka = kut > 90 ? `Зведи до гострого кута: ${f}(180° − α) = ${f === 'sin' ? 'sin α' : `−${f} α`}.` : 'Згадай таблицю: sin 30° = cos 60° = 1/2, sin 0° = cos 90° = 0, tg 45° = 1.';
  const rac = RAC[v.k];
  if (rac) {
    const [n, d] = [v.z * rac[0], rac[1]];
    return {
      pytannia: 'Обчисли.',
      vyraz: `${f} ${kut}° =`,
      vidpovid: d === 1 ? ch(n) : [des(n * 5, 1), `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`],
      pidkazka,
      rozviazok: `${zVelykoi(sposterezhennia)}${kut === 180 ? '' : ` = ${d === 1 ? ch(n) : des(n * 5, 1)}`}.`,
    };
  }
  // Варіанти: значення, протилежне і «сусіднє» з таблиці.
  const susid: Record<string, Kod> = { r3: 'h', h: 'r3', r2: 'r3', t: 's3', s3: 't', x: '1' };
  const usi: string[] =
    v.k === 'x' ? ['0', '1', '-1', TEX.x] : [tex(zn(v.k, 1)), tex(zn(v.k, -1)), tex(zn(susid[v.k], 1)), tex(zn(susid[v.k], -1))];
  const pravylnyi = tex(v);
  const poriadok = r.peremishaty(usi);
  const i = poriadok.indexOf(pravylnyi);
  return {
    pytannia: `Чому дорівнює ${f} ${kut}°? ${poriadok.map((t, j) => `${LITERY[j]}) $${t}$`).join('   ')}`,
    vidpovid: LITERY[i],
    varianty: LITERY,
    pidkazka,
    rozviazok: v.k === 'x' ? 'tg 90° = sin 90° : cos 90° = 1 : 0 — на нуль ділити не можна, тож tg 90° не існує.' : `$${tf(f, kut)} = ${pravylnyi}$ (${sposterezhennia}).`,
  };
}

// ——— Рівень 2 ———

/** sin(180° − α) = sin α, cos(180° − α) = −cos α, tg(180° − α) = −tg α; sin(90° − α) = cos α. */
function zvedennia(r: Vypadok): TrenZavdannia {
  const f = r.vybir(F);
  if (f !== 'tg' && r.shans(0.35)) {
    // 90° − α: sin β = cos(90° − β)
    const b = r.krim(5, 85, [45]);
    const g: Fn = f === 'sin' ? 'cos' : 'sin';
    const varianty = [`${f} ${b}° = ${g} ${90 - b}°`, `${f} ${b}° = −${g} ${90 - b}°`, `${f} ${b}° = ${f} ${90 - b}°`];
    return {
      pytannia: `Який запис правильний? А) ${varianty[0]}   Б) ${varianty[1]}   В) ${varianty[2]}`,
      vidpovid: 'А',
      varianty: ['А', 'Б', 'В'],
      pidkazka: 'sin(90° − α) = cos α і cos(90° − α) = sin α: у прямокутному трикутнику протилежний катет для одного гострого кута — прилеглий для другого.',
      rozviazok: `${b}° + ${90 - b}° = 90°, тож ${f} ${b}° = ${g} (90° − ${b}°) = ${g} ${90 - b}°. Правильно А.`,
    };
  }
  const b = r.krim(91, 179, [90]);
  const a = 180 - b;
  const pravylno = f === 'sin' ? 'А' : 'Б';
  return {
    pytannia: `Який запис правильний? А) ${f} ${b}° = ${f} ${a}°   Б) ${f} ${b}° = −${f} ${a}°`,
    vidpovid: pravylno,
    varianty: ['А', 'Б'],
    pidkazka: 'Точки півкола для кутів α і 180° − α симетричні відносно осі y: ордината (синус) та сама, абсциса (косинус) — протилежна.',
    rozviazok: `${b}° = 180° − ${a}°. ${f === 'sin' ? `sin(180° − α) = sin α, тож sin ${b}° = sin ${a}°` : f === 'cos' ? `cos(180° − α) = −cos α, тож cos ${b}° = −cos ${a}°` : `tg(180° − α) = −tg α, тож tg ${b}° = −tg ${a}°`}. Правильно ${pravylno}.`,
  };
}

/** Чи існує кут від 0° до 180° з таким синусом чи косинусом. */
function chyIsnuie(r: Vypadok): TrenZavdannia {
  const f = r.vybir(['sin', 'cos'] as const);
  const v = r.vybir([-15, -12, -9, -7, -5, -3, 2, 4, 6, 8, 9, 11, 13, 16]); // десяті
  const tak = f === 'sin' ? v >= 0 && v <= 10 : v >= -10 && v <= 10;
  return {
    pytannia: `Чи існує кут α, де 0° ≤ α ≤ 180°, для якого ${f} α = ${des(v, 1)}?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Точки одиничного півкола мають ординату від 0 до 1 і абсцису від −1 до 1. Отже, 0 ≤ sin α ≤ 1, −1 ≤ cos α ≤ 1.',
    rozviazok: f === 'sin' ? `0 ≤ sin α ≤ 1, а ${des(v, 1)} ${tak ? 'лежить у цих межах — так' : v < 0 ? '< 0 — ні (синус кута від 0° до 180° не буває від\'ємним)' : '> 1 — ні'}.` : `−1 ≤ cos α ≤ 1, а ${des(v, 1)} ${tak ? 'лежить у цих межах — так' : 'виходить за ці межі — ні'}.`,
  };
}

/** Кут за табличним значенням (для синуса — уточнюємо, гострий чи тупий). */
function kutZaZnachenniam(r: Vypadok): TrenZavdannia {
  for (;;) {
    const f = r.vybir(F);
    const kut = r.vybir(KUTY);
    const v = znach(f, kut);
    if (v.k === 'x' || kut === 0 || kut === 180) continue;
    let utochnennia = '';
    if (f === 'sin' && kut !== 90) {
      utochnennia = kut < 90 ? ' Кут α гострий.' : ' Кут α тупий.';
    }
    return {
      pytannia: `Знайди кут α (0° ≤ α ≤ 180°), якщо $${TEXF[f]} \\alpha = ${tex(v)}$.${utochnennia}`,
      vidpovid: kut,
      odynytsi: '°',
      nevidome: '$\\alpha$',
      pidkazka: f === 'sin' ? 'Синус однаковий у кутів α і 180° − α: знайди гострий кут, а для тупого відніми його від 180°.' : v.z < 0 ? `Від'ємне значення — кут тупий: знайди гострий кут β, у якого ${f} β — те саме значення без мінуса, тоді α = 180° − β.` : 'Згадай таблицю значень для 0°, 30°, 45°, 60°, 90°.',
      rozviazok: v.z < 0 || (f === 'sin' && kut > 90) ? `$${TEXF[f]} ${180 - kut}° = ${tex(zn(v.k, 1))}$, а кут тупий: α = 180° − ${180 - kut}° = ${kut}°.` : `$${tf(f, kut)} = ${tex(v)}$, тож α = ${kut}°.`,
    };
  }
}

/** Значення виразу з табличних значень, що є раціональними числами. */
function obchyslyty(r: Vypadok): TrenZavdannia {
  for (;;) {
    const dodanky = Array.from({ length: 2 }, () => {
      for (;;) {
        const f = r.vybir(F);
        const kut = r.vybir(KUTY);
        const v = znach(f, kut);
        const rac = RAC[v.k];
        if (rac && v.k !== '0') return { f, kut, n: v.z * rac[0], d: rac[1], k: r.chyslo(1, 4) };
      }
    });
    const [a, b] = dodanky;
    if (a.f === b.f && a.kut === b.kut) continue;
    const minus = r.shans();
    const rez = suma(dr(a.k * a.n, a.d), dr((minus ? -1 : 1) * b.k * b.n, b.d));
    const kz = (k: number) => (k === 1 ? '' : `${k}`);
    const zap = (t: typeof a) => `${kz(t.k)}${t.f} ${t.kut}°`;
    const zn1 = (t: typeof a) => (t.d === 1 ? ch(t.n) : des(t.n * 5, 1));
    const pidst = `${a.k === 1 ? '' : `${a.k} · `}${a.n < 0 ? `(${zn1(a)})` : zn1(a)} ${minus ? '−' : '+'} ${b.k === 1 ? '' : `${b.k} · `}${b.n < 0 ? `(${zn1(b)})` : zn1(b)}`;
    const rezT = rez[1] === 1 ? ch(rez[0]) : des(rez[0] * (10 / rez[1]), 1);
    if (!Number.isInteger(10 / rez[1])) continue;
    return {
      pytannia: `Обчисли ${zap(a)} ${minus ? '−' : '+'} ${zap(b)}.`,
      vidpovid: rezT,
      pidkazka: 'Підстав табличні значення: sin 30° = sin 150° = 0,5, cos 60° = 0,5, cos 120° = −0,5, tg 45° = 1, tg 135° = −1, cos 180° = −1.',
      rozviazok: `${pidst} = ${rezT}.`,
    };
  }
}

// ——— Рівень 3 ———

const TRIIKY: [number, number, number][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];

/** Друга функція за першою: sin²α + cos²α = 1 і знак тупого кута. */
function totozhnist(r: Vypadok): TrenZavdannia {
  const t = r.vybir(TRIIKY);
  const [p, q, c] = r.shans() ? [t[0], t[1], t[2]] : [t[1], t[0], t[2]]; // sin = p/c, cos = ±q/c
  const tupyi = r.shans();
  const s = tupyi ? -1 : 1;
  const vid = r.vybir(['sin', 'cos'] as const);
  const shukaty = r.vybir(vid === 'sin' ? (['cos', 'tg'] as const) : (['sin', 'tg'] as const));
  const dano = vid === 'sin' ? `sin α = ${p}/${c}` : `cos α = ${s < 0 ? '−' : ''}${q}/${c}`;
  const kutT = tupyi ? 'тупий' : 'гострий';
  const rez: [number, number] = shukaty === 'sin' ? [p, c] : shukaty === 'cos' ? [s * q, c] : dr(s * p, q);
  const { vidpovid, pokaz, perevirka } = vidpovidDr(rez);
  const kv = vid === 'sin' ? `cos²α = 1 − ${p * p}/${c * c} = ${q * q}/${c * c}` : `sin²α = 1 − ${q * q}/${c * c} = ${p * p}/${c * c}`;
  const druha = vid === 'sin' ? `cos α = ${s < 0 ? '−' : ''}${q}/${c} (кут ${kutT}, косинус ${s < 0 ? "від'ємний" : 'додатний'})` : `sin α = ${p}/${c} (синус кута від 0° до 180° невід'ємний)`;
  const tg = `tg α = sin α : cos α = ${p}/${c} : (${s < 0 ? '−' : ''}${q}/${c}) = ${s < 0 ? '−' : ''}${p}/${q}`;
  return {
    pytannia: `Кут α — ${kutT}, ${dano}. Знайди ${shukaty} α. Запиши дробом, наприклад ${zrazok(ZRAZKY.drib, vidpovid, perevirka)}.`,
    vidpovid,
    pokaz,
    perevirka,
    pidkazka: `Скористайся тотожністю sin²α + cos²α = 1.${tupyi ? ' Для тупого кута косинус і тангенс від\'ємні.' : ''}`,
    rozviazok: `${kv}, ${druha}.${shukaty === 'tg' ? ` ${tg}.` : ''}`,
  };
}

/** Вирази з квадратами табличних значень: cos²150° − sin²120° + tg 135°. */
function kvadraty(r: Vypadok): TrenZavdannia {
  for (;;) {
    const chleny = Array.from({ length: 3 }, (_, i) => {
      for (;;) {
        const f = r.vybir(F);
        const kut = r.vybir([30, 45, 60, 120, 135, 150]);
        const v = znach(f, kut);
        const kvadrat = i < 2 || r.shans(0.3);
        if (kvadrat) return { f, kut, v, kvadrat, q: KV[v.k]! };
        const rac = RAC[v.k];
        if (rac) return { f, kut, v, kvadrat, q: [v.z * rac[0], rac[1]] as [number, number] };
      }
    });
    const znaky = chleny.map((_, i) => (i === 0 ? 1 : r.shans() ? 1 : -1));
    let rez: [number, number] = [0, 1];
    chleny.forEach((c, i) => (rez = suma(rez, [znaky[i] * c.q[0], c.q[1]])));
    if (chleny[0].f === chleny[1].f && chleny[0].kut === chleny[1].kut) continue;
    if (Math.abs(rez[0]) > 6 * rez[1]) continue;
    const zap = chleny.map((c, i) => `${i === 0 ? '' : znaky[i] > 0 ? ' + ' : ' - '}${TEXF[c.f]}${c.kvadrat ? '^2' : ''} ${c.kut}°`).join('');
    const pidst = chleny
      .map((c, i) => {
        const z = i === 0 ? '' : znaky[i] > 0 ? ' + ' : ' - ';
        const t = c.kvadrat ? `\\left(${tex(c.v)}\\right)^2` : c.v.z < 0 ? `(${tex(c.v)})` : tex(c.v);
        return z + t;
      })
      .join('');
    const chysla = chleny
      .map((c, i) => {
        const z = i === 0 ? '' : znaky[i] > 0 ? ' + ' : ' - ';
        const [n, d] = c.q;
        const t = d === 1 ? String(n) : `\\frac{${Math.abs(n)}}{${d}}`;
        return z + (n < 0 ? (d === 1 ? `(${n})` : `(-${t})`) : t);
      })
      .join('');
    const { vidpovid, pokaz, perevirka } = vidpovidDr(rez);
    return {
      pytannia: `Обчисли $${zap}$. Якщо відповідь — дріб, запиши його через риску, наприклад ${zrazok(ZRAZKY.drib, vidpovid, perevirka)}.`,
      vidpovid,
      pokaz,
      perevirka,
      pidkazka: 'Підстав табличні значення і піднеси до квадрата: (√3/2)² = 3/4, (√2/2)² = 1/2, (√3/3)² = 1/3, (√3)² = 3. Квадрат від\'ємного числа додатний.',
      rozviazok: `$${pidst}$. Отже, $${chysla} = ${tvidpovidDrib(rez[0], rez[1], false)}$.`,
    };
  }
}

/** Тотожності з 90° − α і 180° − α: sin²37° + sin²53° = 1, 5 − cos 137° − cos 43° = 5. */
function sproshchennia(r: Vypadok): TrenZavdannia {
  const a = r.krim(5, 85, [45]);
  const k = r.chyslo(2, 9);
  const vyd = r.chyslo(0, 3);
  if (vyd === 0) {
    const f = r.vybir(['sin', 'cos'] as const);
    const g = f === 'sin' ? 'cos' : 'sin';
    return {
      pytannia: `Обчисли $${TEXF[f]}^2 ${a}° + ${TEXF[f]}^2 ${90 - a}°$.`,
      vidpovid: 1,
      pidkazka: `${a}° + ${90 - a}° = 90°. Заміни ${f} ${90 - a}° на ${g} ${a}°.`,
      rozviazok: `${f} ${90 - a}° = ${f}(90° − ${a}°) = ${g} ${a}°, тож вираз дорівнює ${f}²${a}° + ${g}²${a}° = 1 (основна тотожність).`,
    };
  }
  if (vyd === 1) {
    const b = 180 - a;
    return {
      pytannia: `Обчисли $${k} - \\cos ${b}° - \\cos ${a}°$.`,
      vidpovid: k,
      pidkazka: `${b}° = 180° − ${a}°, а cos(180° − α) = −cos α.`,
      rozviazok: `cos ${b}° = −cos ${a}°, тож ${k} − cos ${b}° − cos ${a}° = ${k} + cos ${a}° − cos ${a}° = ${k}.`,
    };
  }
  if (vyd === 2) {
    const b = 180 - a;
    return {
      pytannia: `Обчисли $${k} + \\sin ${a}° - \\sin ${b}°$.`,
      vidpovid: k,
      pidkazka: `${b}° = 180° − ${a}°, а sin(180° − α) = sin α.`,
      rozviazok: `sin ${b}° = sin ${a}°, тож ${k} + sin ${a}° − sin ${b}° = ${k}.`,
    };
  }
  const b = 180 - a;
  return {
    pytannia: `Обчисли $\\tg ${a}° + \\tg ${b}° + ${k}$.`,
    vidpovid: k,
    pidkazka: `${b}° = 180° − ${a}°, а tg(180° − α) = −tg α.`,
    rozviazok: `tg ${b}° = −tg ${a}°, тож tg ${a}° + tg ${b}° = 0, а весь вираз дорівнює ${k}.`,
  };
}

export default {
  rivni: ['знак і табличні значення', 'формули 180° − α і 90° − α, межі синуса й косинуса, кут за значенням', 'sin²α + cos²α = 1, вирази з квадратами, тотожності'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([znakFunktsii, tablychne, tablychne])(r);
    if (riven === 2) return r.vybir([zvedennia, chyIsnuie, kutZaZnachenniam, obchyslyty])(r);
    return r.vybir([totozhnist, totozhnist, kvadraty, sproshchennia])(r);
  },
} satisfies Henerator;
