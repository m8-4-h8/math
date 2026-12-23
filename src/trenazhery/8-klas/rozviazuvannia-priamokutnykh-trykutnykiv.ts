// Розв'язування прямокутних трикутників: яка функція пов'язує відому й шукану сторони, катет за гіпотенузою чи другим
// катетом і кутом; гіпотенуза за катетом (ділення), кут за двома сторонами й таблицею, другий гострий кут, який вираз
// правильний; висота дерева, драбина, повітряний змій, маяк, рівнобедрений трикутник, прямокутник, ромб, трапеція.
// Наближені значення синуса, косинуса й тангенса дано в умові, відповідь округлюємо до десятих (або до цілих).
import { des, type Henerator, type Vypadok, type TrenZavdannia } from '../dopomoha.ts';
import { hostryiKut, hostryiKutZruchnyi, type HostryiKutOpts, type PidpysyStorin, stsenaKuta } from '../hostryi-kut.ts';
import { doDesiatykh, type Funktsiia, perevirkaChysla, tochno, tysiachni, zTys } from '../tryhonometriia.ts';

type Bukvy = [string, string, string];
/** Перша буква — вершина даного гострого кута, остання — прямого. */
const LITERY: Bukvy[] = [['A', 'B', 'C'], ['B', 'A', 'C'], ['K', 'M', 'P'], ['D', 'E', 'F'], ['P', 'R', 'T'], ['N', 'M', 'K']];
const FN: Funktsiia[] = ['sin', 'cos', 'tg'];
type S = 'a' | 'b' | 'c';
const NAZVA: Record<S, string> = { a: 'катет, протилежний куту', b: 'катет, прилеглий до кута', c: 'гіпотенуза' };
const st = (x: string, y: string) => (x < y ? x + y : y + x);
const tr = (l: Bukvy) => [...l].sort().join('');
const storony = ([A, B, C]: Bukvy): Record<S, string> => ({ a: st(B, C), b: st(A, C), c: st(A, B) });
const sm = (n: number) => `${n} см`;
/** Три значення для кута: дитина сама вибирає потрібне. */
const znachennia = (k: number) => FN.map((f) => `${f} ${k}° ≈ ${zTys(tysiachni(f, k))}`).join(', ');
/** Функція, що пов'язує дві сторони: катети — тангенс, протилежний і гіпотенуза — синус, прилеглий і гіпотенуза — косинус. */
const funktsiia = (x: S, y: S): Funktsiia => (x !== 'c' && y !== 'c' ? 'tg' : x === 'a' || y === 'a' ? 'sin' : 'cos');
/** Чи множимо відому сторону `x` на значення функції, щоб дістати `y` (інакше — ділимо). */
const mnozhymo = (x: S, y: S) => (y === 'a' ? true : y === 'b' ? x === 'c' : false);

function malunok(r: Vypadok, kut: number, o: Omit<HostryiKutOpts, 'kut'>) {
  for (let i = 0; i < 14; i++) {
    const spr: HostryiKutOpts = { kut, povorot: r.vybir([0, 0, 0, 90, 180, 270, 25, 140, 205, 320]), dzerkalo: r.shans(), ...o };
    if (hostryiKutZruchnyi(spr)) return hostryiKut(spr);
  }
  return hostryiKut({ kut, ...o });
}

/** Відома сторона, шукана сторона, кут і стійко округлена відповідь у десятих. */
function odynKrok(r: Vypadok, pary: [S, S][], krok = 10) {
  for (;;) {
    const [vid, shuk] = r.vybir(pary);
    const kut = r.krim(20, 70, [30, 45, 60]);
    const x = r.chyslo(4, 40);
    const fn = funktsiia(vid, shuk);
    const t = tysiachni(fn, kut);
    const mnozh = mnozhymo(vid, shuk);
    const [tabl, tochne] = mnozh ? [(x * t) / 1000, x * tochno(fn, kut)] : [x / (t / 1000), x / tochno(fn, kut)];
    const v = doDesiatykh(tabl, tochne, krok);
    if (v === null || v < 2 * krok || v > 60 * krok) continue;
    return { vid, shuk, kut, x, fn, t, mnozh, tabl, v };
  }
}
type Krok = ReturnType<typeof odynKrok>;
/** «20 · 0,574 = 11,48 ≈ 11,5» або «12 : 0,643 ≈ 18,7». */
const obchyslennia = (k: Krok, krok = 10) => {
  const vidp = krok === 10 ? des(k.v, 1) : String(k.v);
  if (!k.mnozh) return `${k.x} : ${zTys(k.t)} ≈ ${vidp}`;
  const dobutok = des(k.x * k.t, 3);
  return dobutok === vidp || dobutok === des(k.v, 1) ? `${k.x} · ${zTys(k.t)} = ${dobutok}` : `${k.x} · ${zTys(k.t)} = ${dobutok} ≈ ${vidp}`;
};
const poiasnennia = (k: Krok, l: Bukvy) => {
  const s = storony(l);
  const [chys, znam] = k.fn === 'sin' ? [s.a, s.c] : k.fn === 'cos' ? [s.b, s.c] : [s.a, s.b];
  return `${s[k.vid]} — ${NAZVA[k.vid]}${k.vid === 'c' ? '' : ` ${l[0]}`}, ${s[k.shuk]} — ${NAZVA[k.shuk]}${k.shuk === 'c' ? '' : ` ${l[0]}`}. Їх пов'язує ${k.fn} ${l[0]} — відношення ${chys} до ${znam}`;
};

function zavdanniaNaStoronu(r: Vypadok, k: Krok, pidkazka: string): TrenZavdannia {
  const l = r.vybir(LITERY);
  const s = storony(l);
  const p: PidpysyStorin = { [k.vid]: sm(k.x), [k.shuk]: '?' };
  return {
    pytannia: `У трикутнику ${tr(l)} кут ${l[2]} прямий, кут ${l[0]} дорівнює ${k.kut}°, ${s[k.vid]} = ${sm(k.x)}. Знайди ${s[k.shuk]} з точністю до десятих. Потрібне значення вибери: ${znachennia(k.kut)}.`,
    malunok: malunok(r, k.kut, { litery: l, kuty: { A: `${k.kut}°` }, pidpysy: p }),
    vidpovid: des(k.v, 1),
    perevirka: perevirkaChysla(k.v / 10),
    odynytsi: 'см',
    pidkazka,
    rozviazok: `${poiasnennia(k, l)}. Тому ${s[k.shuk]} — це ${s[k.vid]} ${k.mnozh ? '·' : ':'} ${k.fn} ${l[0]}: ${obchyslennia(k)} см.`,
  };
}

// ——— Рівень 1 ———

/** Яка функція пов'язує відому й шукану сторони? */
function yakaFunktsiia(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const s = storony(l);
  const [vid, shuk] = r.vybir([['a', 'c'], ['c', 'a'], ['b', 'c'], ['c', 'b'], ['a', 'b'], ['b', 'a']] as [S, S][]);
  const kut = r.krim(22, 68, [30, 45, 60]);
  const x = r.chyslo(5, 30);
  const fn = funktsiia(vid, shuk);
  return {
    pytannia: `У трикутнику ${tr(l)} кут ${l[2]} прямий, відомо кут ${l[0]} і ${s[vid]}, треба знайти ${s[shuk]}. Яка функція кута ${l[0]} пов'язує ці сторони?`,
    malunok: malunok(r, kut, { litery: l, kuty: { A: `${kut}°` }, pidpysy: { [vid]: sm(x), [shuk]: '?' } }),
    vidpovid: fn,
    varianty: ['sin', 'cos', 'tg'],
    pidkazka: `Підпиши сторони відносно кута ${l[0]}: гіпотенуза, протилежний катет, прилеглий катет.`,
    rozviazok: `${s[vid]} — ${NAZVA[vid]}${vid === 'c' ? '' : ` ${l[0]}`}, ${s[shuk]} — ${NAZVA[shuk]}${shuk === 'c' ? '' : ` ${l[0]}`}. Це ${fn}.`,
  };
}
const katetZaHipotenuzoiu = (r: Vypadok) =>
  zavdanniaNaStoronu(r, odynKrok(r, [['c', 'a'], ['c', 'b']]), 'Відома сторона — гіпотенуза. Шуканий катет протилежний куту чи прилеглий? Протилежний — синус, прилеглий — косинус. Катет знаходимо множенням.');
const katetZaKatetom = (r: Vypadok) =>
  zavdanniaNaStoronu(r, odynKrok(r, [['b', 'a']]), 'Гіпотенузи в задачі немає — лише два катети. Їх пов\'язує тангенс: протилежний катет до прилеглого.');

/** Другий гострий кут. */
function druhyiKut(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const k = r.krim(12, 78, [45]);
  return {
    pytannia: `У трикутнику ${tr(l)} кут ${l[2]} прямий, кут ${l[0]} дорівнює ${k}°. Знайди кут ${l[1]}.`,
    malunok: malunok(r, k, { litery: l, kuty: { A: `${k}°`, B: '?' } }),
    vidpovid: 90 - k,
    odynytsi: '°',
    pidkazka: 'Сума гострих кутів прямокутного трикутника дорівнює 90°.',
    rozviazok: `90° − ${k}° = ${90 - k}°.`,
  };
}

// ——— Рівень 2 ———

const hipotenuza = (r: Vypadok) =>
  zavdanniaNaStoronu(r, odynKrok(r, [['a', 'c'], ['b', 'c']]), 'Шукаємо гіпотенузу, вона стоїть у знаменнику відношення. Тому катет ділимо на синус або косинус. Гіпотенуза має вийти довшою за катет.');
const katetDilenniam = (r: Vypadok) =>
  zavdanniaNaStoronu(r, odynKrok(r, [['a', 'b']]), 'Обидві сторони — катети, їх пов\'язує тангенс. Шуканий катет — прилеглий, він у знаменнику, тож ділимо.');

/** Який вираз правильний: множити чи ділити, синус чи косинус? */
function yakyiVyraz(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const s = storony(l);
  const [vid, shuk] = r.vybir([['a', 'c'], ['b', 'c'], ['c', 'a'], ['c', 'b'], ['a', 'b'], ['b', 'a']] as [S, S][]);
  const kut = r.krim(22, 68, [30, 45, 60]);
  const x = r.chyslo(5, 30);
  const fn = funktsiia(vid, shuk);
  const m = mnozhymo(vid, shuk);
  const zap = (g: Funktsiia, mn: boolean) => `${x} ${mn ? '·' : ':'} ${g} ${kut}°`;
  const insha: Funktsiia = fn === 'sin' ? 'cos' : fn === 'cos' ? 'sin' : r.vybir(['sin', 'cos']);
  const usi = r.peremishaty([zap(fn, m), zap(fn, !m), zap(insha, m)]);
  const vidp = ['А', 'Б', 'В'][usi.indexOf(zap(fn, m))];
  return {
    pytannia: `У трикутнику ${tr(l)} кут ${l[2]} прямий, кут ${l[0]} дорівнює ${kut}°, ${s[vid]} = ${sm(x)}. Який вираз дає довжину ${s[shuk]}?\nА) ${usi[0]}\nБ) ${usi[1]}\nВ) ${usi[2]}`,
    malunok: malunok(r, kut, { litery: l, kuty: { A: `${kut}°` }, pidpysy: { [vid]: sm(x), [shuk]: '?' } }),
    vidpovid: vidp,
    varianty: ['А', 'Б', 'В'],
    pidkazka: `Спершу вибери функцію за двома сторонами. Потім подумай: ${s[shuk]} у чисельнику відношення чи в знаменнику?`,
    rozviazok: `${s[vid]} — ${NAZVA[vid]}${vid === 'c' ? '' : ` ${l[0]}`}, ${s[shuk]} — ${NAZVA[shuk]}${shuk === 'c' ? '' : ` ${l[0]}`}, тож функція — ${fn}. ${s[shuk]} ${m ? 'у чисельнику, тому множимо' : 'у знаменнику, тому ділимо'}: ${zap(fn, m)}. Правильно ${vidp}.`,
  };
}

/** Кут за двома сторонами: найближче значення з чотирьох рядків таблиці. */
function kutZaStoronamy(r: Vypadok): TrenZavdannia {
  const l = r.vybir(LITERY);
  const s = storony(l);
  for (;;) {
    const [x, y] = r.vybir([['a', 'c'], ['b', 'c'], ['a', 'b']] as [S, S][]);
    const fn = funktsiia(x, y);
    const [m, n] = [r.chyslo(3, 30), r.chyslo(5, 40)];
    if (fn !== 'tg' && m >= n - 1) continue;
    const vidn = m / n;
    const g = (fn === 'sin' ? Math.asin(vidn) : fn === 'cos' ? Math.acos(vidn) : Math.atan(vidn)) * (180 / Math.PI);
    const k = Math.round(g);
    // Кут має бути близько до цілого числа градусів: тоді найближче значення таблиці очевидне.
    if (Math.abs(g - k) > 0.25 || k < 22 || k > 68 || [30, 45, 60].includes(k)) continue;
    const pochatok = k - r.chyslo(1, 2);
    const riadky = [0, 1, 2, 3].map((i) => pochatok + i);
    const zn = des(Math.round(vidn * 1000), 3);
    return {
      pytannia: `У трикутнику ${tr(l)} кут ${l[2]} прямий, ${s[x]} = ${sm(m)}, ${s[y]} = ${sm(n)}. Знайди кут ${l[0]} з точністю до градуса. З таблиці: ${riadky.map((q) => `${fn} ${q}° ≈ ${zTys(tysiachni(fn, q))}`).join(', ')}.`,
      malunok: malunok(r, g, { litery: l, kuty: { A: '?' }, pidpysy: { [x]: sm(m), [y]: sm(n) } }),
      vidpovid: k,
      odynytsi: '°',
      pidkazka: `Поділи ${s[x]} на ${s[y]} і знайди в таблиці найближче значення.`,
      rozviazok: `${fn} ${l[0]} — відношення ${s[x]} до ${s[y]}: ${m} : ${n} ≈ ${zn}. Найближче значення в таблиці — ${zTys(tysiachni(fn, k))}, тож кут ≈ ${k}°.`,
    };
  }
}

// ——— Рівень 3 ———

/** Задача на один крок із даними «сторона, кут», відповідь стійка до округлень. */
function stiiko(r: Vypadok, dani: () => { x: number; kut: number; fn: Funktsiia; mnozh: boolean; dodaty?: number; razy?: number }, krok = 10, mezhi: [number, number] = [1, 200]) {
  for (;;) {
    const { x, kut, fn, mnozh, dodaty = 0, razy = 1 } = dani();
    const t = tysiachni(fn, kut);
    const [tabl, tochne] = mnozh ? [(razy * x * t) / 1000 + dodaty, razy * x * tochno(fn, kut) + dodaty] : [(razy * x) / (t / 1000) + dodaty, (razy * x) / tochno(fn, kut) + dodaty];
    const v = doDesiatykh(tabl, tochne, krok);
    if (v === null || v < mezhi[0] * krok || v > mezhi[1] * krok) continue;
    // Дитина може округлити половину, а вже потім подвоїти: відповідь має вийти та сама.
    if (razy > 1 && razy * Math.round((tabl * krok) / razy) !== v) continue;
    return { x, kut, fn, t, v, tabl, vidp: krok === 10 ? des(v, 1) : String(v), perevirka: perevirkaChysla(v / krok) };
  }
}

function derevo(r: Vypadok): TrenZavdannia {
  const zOchyma = r.shans(0.4);
  const k = stiiko(r, () => ({ x: r.chyslo(10, 35), kut: r.krim(25, 58, [30, 45]), fn: 'tg', mnozh: true, dodaty: zOchyma ? 1.6 : 0 }), 10, [5, 45]);
  const [shcho, chyia, shchoZnak] = r.vybir([['дерева', 'його верхівку', 'Дерево'], ['щогли', 'її верхівку', 'Щогла'], ['дзвіниці', 'її верхівку', 'Дзвіниця']]);
  const dob = des(k.x * k.t, 3);
  return {
    pytannia: `Від ${shcho} відійшли на ${k.x} м. ${zOchyma ? `З висоти очей, 1,6 м над землею, ${chyia} видно під кутом ${k.kut}° до горизонту.` : `З точки на землі ${chyia} видно під кутом ${k.kut}°.`} Знайди висоту ${shcho} з точністю до десятих метра. Потрібне значення вибери: ${znachennia(k.kut)}.`,
    ...(shcho === 'дерева' && !zOchyma ? { malunok: stsenaKuta({ stsena: 'derevo', kut: k.kut, pidpysy: { a: '?', b: `${k.x} м` } }) } : {}),
    vidpovid: k.vidp,
    perevirka: k.perevirka,
    odynytsi: 'м',
    pidkazka: `${shchoZnak} — катет, протилежний куту, відстань по землі — прилеглий катет. ${zOchyma ? 'Не забудь додати висоту очей.' : 'Гіпотенузи в задачі немає.'}`,
    rozviazok: `Два катети пов'язує тангенс: ${k.x} · ${zTys(k.t)} = ${dob} м.${zOchyma ? ` Додаємо висоту очей: ${dob} + 1,6 = ${des(k.x * k.t + 1600, 3)} м.` : ''} З точністю до десятих — ${k.vidp} м.`,
  };
}

function drabyna(r: Vypadok): TrenZavdannia {
  const vysota = r.shans();
  const k = stiiko(r, () => ({ x: r.chyslo(6, 18) / 2, kut: r.chyslo(61, 70), fn: vysota ? 'sin' : 'cos', mnozh: true }), 10, [1, 12]);
  const c = des(k.x * 10, 1);
  return {
    pytannia: `Драбина завдовжки ${c} м спирається на стіну й утворює із землею кут ${k.kut}°. ${vysota ? 'На яку висоту вона дістає?' : 'На якій відстані від стіни стоїть її низ?'} Округли до десятих метра. Потрібне значення вибери: ${znachennia(k.kut)}.`,
    malunok: stsenaKuta({ stsena: 'drabyna', kut: k.kut, pidpysy: { c: `${c} м`, [vysota ? 'a' : 'b']: '?' } }),
    vidpovid: k.vidp,
    perevirka: k.perevirka,
    odynytsi: 'м',
    pidkazka: `Драбина — гіпотенуза. ${vysota ? 'Висота — катет, протилежний куту' : 'Відстань від стіни — катет, прилеглий до кута'} ${k.kut}°.`,
    rozviazok: `Гіпотенузу й ${vysota ? 'протилежний катет пов\'язує синус' : 'прилеглий катет пов\'язує косинус'}: ${c} · ${zTys(k.t)} = ${des(k.x * 10 * k.t, 4)} ≈ ${k.vidp} м.`,
  };
}

function zmii(r: Vypadok): TrenZavdannia {
  const k = stiiko(r, () => ({ x: 5 * r.chyslo(6, 16), kut: r.krim(35, 68, [45, 60]), fn: 'sin', mnozh: true }), 1, [10, 90]);
  return {
    pytannia: `Повітряний змій тримається на натягнутій мотузці завдовжки ${k.x} м. Мотузка утворює із землею кут ${k.kut}°. На якій висоті змій? Округли до цілих метрів. Потрібне значення вибери: ${znachennia(k.kut)}.`,
    malunok: stsenaKuta({ stsena: 'zmii', kut: k.kut, pidpysy: { a: '?', c: `${k.x} м` } }),
    vidpovid: k.vidp,
    perevirka: k.perevirka,
    odynytsi: 'м',
    pidkazka: 'Мотузка — гіпотенуза, висота змія — катет, протилежний куту.',
    rozviazok: `Висота: ${k.x} · ${zTys(k.t)} = ${des(k.x * k.t, 3)} ≈ ${k.vidp} м.`,
  };
}

function maiak(r: Vypadok): TrenZavdannia {
  const k = stiiko(r, () => ({ x: r.chyslo(20, 60), kut: r.krim(24, 45, [30, 45]), fn: 'tg', mnozh: false }), 1, [30, 130]);
  return {
    pytannia: `З верхівки маяка заввишки ${k.x} м видно човен. Кут зниження (між горизонталлю й напрямом на човен) — ${k.kut}°. Яка відстань від маяка до човна по воді? Округли до цілих метрів. Потрібне значення вибери: ${znachennia(k.kut)}.`,
    malunok: stsenaKuta({ stsena: 'maiak', kut: k.kut, pidpysy: { a: `${k.x} м`, b: '?' } }),
    vidpovid: k.vidp,
    perevirka: k.perevirka,
    odynytsi: 'м',
    pidkazka: 'Кут біля човна дорівнює куту зниження — це різносторонні кути. Маяк — катет, протилежний цьому куту, а відстань — прилеглий.',
    rozviazok: `Кут біля човна теж ${k.kut}°. Відстань — прилеглий катет, він у знаменнику тангенса, тож ділимо: ${k.x} : ${zTys(k.t)} ≈ ${k.vidp} м.`,
  };
}

/** Рівнобедрений трикутник, прямокутник, ромб: спершу знайти прямокутний трикутник. */
function fihury(r: Vypadok): TrenZavdannia {
  const typ = r.chyslo(0, 4);
  if (typ === 0) {
    const k = stiiko(r, () => ({ x: r.chyslo(6, 30), kut: r.krim(25, 70, [30, 45, 60]), fn: 'cos', mnozh: true, razy: 2 }), 10, [4, 60]);
    return {
      pytannia: `Бічна сторона рівнобедреного трикутника — ${sm(k.x)}, кут при основі — ${k.kut}°. Знайди основу з точністю до десятих. Потрібне значення вибери: ${znachennia(k.kut)}.`,
      vidpovid: k.vidp,
      perevirka: k.perevirka,
      odynytsi: 'см',
      pidkazka: 'Проведи висоту до основи: вона ділить основу навпіл. Половина основи — катет, прилеглий до кута при основі.',
      rozviazok: `Половина основи: ${k.x} · ${zTys(k.t)} = ${des(k.x * k.t, 3)} см. Уся основа: 2 · ${des(k.x * k.t, 3)} = ${des(2 * k.x * k.t, 3)} ≈ ${k.vidp} см.`,
    };
  }
  if (typ === 1) {
    const k = stiiko(r, () => ({ x: r.chyslo(6, 30), kut: r.krim(25, 70, [30, 45, 60]), fn: 'sin', mnozh: true }), 10, [4, 60]);
    return {
      pytannia: `Бічна сторона рівнобедреного трикутника — ${sm(k.x)}, кут при основі — ${k.kut}°. Знайди висоту, проведену до основи, з точністю до десятих. Потрібне значення вибери: ${znachennia(k.kut)}.`,
      vidpovid: k.vidp,
      perevirka: k.perevirka,
      odynytsi: 'см',
      pidkazka: 'Висота — катет, протилежний куту при основі, а бічна сторона — гіпотенуза.',
      rozviazok: `Висота: ${k.x} · ${zTys(k.t)} = ${des(k.x * k.t, 3)} ≈ ${k.vidp} см.`,
    };
  }
  if (typ === 2) {
    const bilsha = r.shans();
    const k = stiiko(r, () => ({ x: r.chyslo(8, 40), kut: r.krim(20, 44, [30]), fn: bilsha ? 'cos' : 'sin', mnozh: true }), 10, [3, 60]);
    return {
      pytannia: `Діагональ прямокутника — ${sm(k.x)}, вона утворює з більшою стороною кут ${k.kut}°. Знайди ${bilsha ? 'більшу' : 'меншу'} сторону з точністю до десятих. Потрібне значення вибери: ${znachennia(k.kut)}.`,
      vidpovid: k.vidp,
      perevirka: k.perevirka,
      odynytsi: 'см',
      pidkazka: `Діагональ — гіпотенуза, сторони — катети. ${bilsha ? 'Більша сторона прилегла до даного кута.' : 'Менша сторона протилежна даному куту.'}`,
      rozviazok: `${bilsha ? 'Більша сторона — прилеглий катет, косинус' : 'Менша сторона — протилежний катет, синус'}: ${k.x} · ${zTys(k.t)} = ${des(k.x * k.t, 3)} ≈ ${k.vidp} см.`,
    };
  }
  if (typ === 3) {
    const k = stiiko(r, () => ({ x: r.chyslo(5, 25), kut: r.krim(20, 44, [30]), fn: 'cos', mnozh: true, razy: 2 }), 10, [6, 60]);
    return {
      pytannia: `Сторона ромба — ${sm(k.x)}, гострий кут — ${2 * k.kut}°. Знайди більшу діагональ з точністю до десятих. Потрібне значення вибери: ${znachennia(k.kut)}.`,
      vidpovid: k.vidp,
      perevirka: k.perevirka,
      odynytsi: 'см',
      pidkazka: 'Діагоналі ромба перпендикулярні, діляться навпіл і ділять його кути навпіл. Сторона ромба — гіпотенуза.',
      rozviazok: `Більша діагональ ділить гострий кут навпіл: ${2 * k.kut}° : 2 = ${k.kut}°. Її половина — прилеглий катет: ${k.x} · ${zTys(k.t)} = ${des(k.x * k.t, 3)} см. Уся діагональ: 2 · ${des(k.x * k.t, 3)} = ${des(2 * k.x * k.t, 3)} ≈ ${k.vidp} см.`,
    };
  }
  const k = stiiko(r, () => ({ x: r.chyslo(5, 24), kut: r.krim(35, 70, [45, 60]), fn: 'sin', mnozh: true }), 10, [3, 40]);
  return {
    pytannia: `Бічна сторона трапеції — ${sm(k.x)}, вона утворює з більшою основою кут ${k.kut}°. Знайди висоту трапеції з точністю до десятих. Потрібне значення вибери: ${znachennia(k.kut)}.`,
    vidpovid: k.vidp,
    perevirka: k.perevirka,
    odynytsi: 'см',
    pidkazka: 'Проведи висоту з кінця цієї бічної сторони: бічна сторона — гіпотенуза, висота — катет, протилежний даному куту.',
    rozviazok: `Висота: ${k.x} · ${zTys(k.t)} = ${des(k.x * k.t, 3)} ≈ ${k.vidp} см.`,
  };
}

export default {
  rivni: ['вибрати функцію, знайти катет', 'гіпотенуза, кут за сторонами: множити чи ділити', 'дерево, драбина, змій, маяк, фігури'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([yakaFunktsiia, yakaFunktsiia, katetZaHipotenuzoiu, katetZaHipotenuzoiu, katetZaKatetom, druhyiKut])(r);
    if (riven === 2) return r.vybir([hipotenuza, hipotenuza, katetDilenniam, yakyiVyraz, yakyiVyraz, kutZaStoronamy, kutZaStoronamy])(r);
    return r.vybir([derevo, drabyna, zmii, maiak, fihury, fihury])(r);
  },
} satisfies Henerator;
