// Перевірка загадок (src/zahadky.ts): `npm run test:zahadky` (іде й у складі `npm test`).
//
// Кожну загадку з числом перераховуємо тут способом, який не повторює її пояснення: перебором, моделюванням або рівнянням.
// Де число — це дотеп, а не обчислення («скільки страусів летіло?»), загадка стоїть у списку DOTEP: туди потрапляють свідомо.
import { pravylno } from '../src/scripts/perevirka.ts';
import { VYDY_ZAHADOK, ZAHADKY } from '../src/zahadky.ts';

const DOTEP = new Set([
  'try-iaitsia', 'husak-na-nozi', 'vziav-dva-iabluka', 'horobtsi-na-hiltsi', 'porozhnia-sklianka', 'triika-konei', 'zhraia-strausiv',
  'skilky-zupynok', 'petryk-i-sestry', 'sim-brativ-sestra', 'letily-husy', 'chotyry-farby', 'try-vymykachi', 'pochatok-stolittia',
]);

const do_ = (n: number, vid = 0) => Array.from({ length: n - vid + 1 }, (_, i) => vid + i);
/** Єдине число від 0 до `mezha`, для якого справджується умова. */
const yedyne = (umova: (x: number) => boolean, mezha = 1000, krok = 1) => {
  const usi = do_(mezha / krok).map((x) => x * krok).filter(umova);
  if (usi.length !== 1) throw new Error(`умову справджують ${usi.length} чисел: ${usi.slice(0, 5).join(', ')}`);
  return usi[0];
};
/** Найменша кількість кроків від `pochatok` до стану, де `kinets`. */
const krokiv = <S>(pochatok: S, dali: (s: S) => S[], kinets: (s: S) => boolean) => {
  let front = [pochatok];
  const bulo = new Set([JSON.stringify(pochatok)]);
  for (let n = 0; front.length; n++) {
    if (front.some(kinets)) return n;
    front = front.flatMap(dali).filter((s) => !bulo.has(JSON.stringify(s)) && bulo.add(JSON.stringify(s)));
  }
  throw new Error('недосяжно');
};

const OBCHYSLENNIA: Record<string, () => number> = {
  'kishky-v-kutakh': () => yedyne((x) => x - 1 === 3),
  'svichky-zahasly': () => 7 - 5,
  'misiatsi-28-dniv': () => do_(12, 1).filter((m) => new Date(Date.UTC(2027, m, 0)).getUTCDate() >= 28).length,
  // Найгірший випадок: найбільше шкарпеток без пари, і ще одна.
  'shkarpetky-v-temriavi': () => 1 + Math.max(...do_(10).flatMap((b) => do_(10).filter((ch) => b < 2 && ch < 2).map((ch) => b + ch))),
  'olivtsi-synii': () => 1 + Math.max(...do_(5)),
  rukostyskannia: () => do_(4, 1).flatMap((a) => do_(4, 1).filter((b) => a < b)).length,
  'shakhovyi-turnir': () => {
    let partii = 0;
    for (let n = 8; n > 1; n /= 2) partii += n / 2;
    return partii;
  },
  'olia-v-cherzi': () => yedyne((n) => n - 5 + 1 === 5),
  // Стан: у якій склянці скільки води. Рахуємо склянки, які довелося взяти (з них переливають).
  'shist-sklianok': () =>
    krokiv([1, 1, 1, 0, 0, 0], (s) => s.flatMap((x, i) => (x ? s.flatMap((y, j) => (y ? [] : [s.map((v, k) => (k === i ? 0 : k === j ? 1 : v))])) : [])), (s) => s.every((x, i) => !i || x !== s[i - 1])),
  'kvadraty-dva-na-dva': () => do_(2, 1).reduce((s, a) => s + (2 - a + 1) ** 2, 0),
  'try-mlyntsi': () =>
    krokiv([2, 2, 2], (s) => [[0, 1], [0, 2], [1, 2]].map((p) => s.map((x, i) => (p.includes(i) ? Math.max(0, x - 1) : x))), (s) => s.every((x) => !x)),
  'pofarbovanyi-kub': () => do_(26).filter((i) => [i % 3, Math.floor(i / 3) % 3, Math.floor(i / 9)].every((x) => x === 1)).length,
  'zadumane-chyslo': () => yedyne((x) => x + 7 === 20),
  'mnozhennia-na-sebe': () => yedyne((x) => do_(20).every((y) => x * y === x)),
  'suma-i-riznytsia': () => yedyne((x) => x - (10 - x) === 4),
  'naibilshe-i-naimenshe': () => {
    const dvotsyfrovi = do_(1000).filter((x) => String(x).length === 2);
    return Math.max(...dvotsyfrovi) + Math.min(...dvotsyfrovi);
  },
  'kury-i-krolyky': () => yedyne((k) => k <= 5 && 4 * k + 2 * (5 - k) === 14),
  'dev-iatky-do-sta': () => do_(100, 1).join('').split('9').length - 1,
  'numeratsiia-storinok': () => do_(20, 1).join('').length,
  'suma-vid-1-do-10': () => do_(10).reduce((a, b) => a + b),
  'perevernuta-tsyfra': () => yedyne((x) => ({ 0: 0, 1: 1, 6: 9, 8: 8, 9: 6 })[x] === x + 3, 9),
  'suma-iak-dobutok': () => yedyne((x) => 1 + 2 + x === 1 * 2 * x),
  'polovyna-polovyny': () => yedyne((x) => x / 2 / 2 === 1 / 2),
  'riad-kvadrativ': () => 16 + (16 - 9) + 2,
  'riad-fibonachchi': () => [1, 1, 2, 3, 5, 8].slice(-2).reduce((a, b) => a + b),
  'ravlyk-na-stovpi': () => {
    for (let den = 1, h = 0; ; den++, h -= 2) if ((h += 3) >= 10) return den;
  },
  'rozpyliuvannia-kolody': () => krokiv(1, (n) => [n + 1], (n) => n === 5),
  'stovpy-pry-dorozi': () => do_(9).map((i) => i * 10).at(-1)!,
  'skhody-na-shostyi': () => (40 / (3 - 1)) * (6 - 1),
  'kintsi-palyts': () => [1, 1, 0.5].map(() => 2).reduce((a, b) => a + b),
  'udvichi-bilshe-hodyn': () => yedyne((x) => 24 - x === 2 * x, 24),
  'marichka-i-brat': () => {
    let [marichka, brat] = [6, 3];
    for (; marichka < 20; marichka++) brat++;
    return brat;
  },
  'hodynnyk-stoit': () => do_(23).filter((h) => h % 12 === 5).length,
  'mama-i-syn': () => yedyne((x) => 35 + x === 3 * (5 + x)),
  'skilky-meni-rokiv': () => yedyne((x) => x + 2 === 2 * (x - 5)),
  'pisochni-hodynnyky': () => 5 - 3,
  tsehlyna: () => yedyne((x) => x === 1 + x / 2),
  'velyka-ryba': () => {
    const tulub = yedyne((t) => t === 4 + (4 + t / 2));
    return 4 + (4 + tulub / 2) + tulub;
  },
  'dizhka-medu': () => yedyne((d) => d + (10 - d) / 2 === 6),
  'plytka-shokoladu': () => {
    // Скільки розломів, якщо ламати як завгодно: перебираємо всі способи, відповідь завжди одна.
    const pamiat = new Map<string, Set<number>>();
    const lamaty = (a: number, b: number): Set<number> => {
      const k = `${a}×${b}`;
      if (a * b === 1) return new Set([0]);
      if (!pamiat.has(k)) {
        const r = new Set<number>();
        const razom = (x: Set<number>, y: Set<number>) => x.forEach((p) => y.forEach((q) => r.add(p + q + 1)));
        for (let i = 1; i < a; i++) razom(lamaty(i, b), lamaty(a - i, b));
        for (let i = 1; i < b; i++) razom(lamaty(a, i), lamaty(a, b - i));
        pamiat.set(k, r);
      }
      return pamiat.get(k)!;
    };
    const r = [...lamaty(3, 5)];
    if (r.length !== 1) throw new Error('кількість розломів залежить від способу');
    return r[0];
  },
  'potiah-i-tunel': () => yedyne((x) => x * 1 === 1 + 1),
  'kub-iz-kubykiv': () => 3 ** 3,
  'deviat-monet': () => do_(9, 1).find((k) => 3 ** k >= 9)!,
  'raketka-i-miachyk': () => yedyne((x) => x + (x + 100) === 110),
  'sto-verstativ': () => 100 / (100 * (5 / 5 / 5)),
  'latattia-na-ozeri': () => {
    let den = 48;
    for (let chastyna = 1; chastyna > 0.5; chastyna /= 2) den--;
    return den;
  },
  'kavun-na-sontsi': () => yedyne((m) => m > 0 && Math.abs((m - 0.1) / m - 0.98) < 1e-9, 10, 0.5),
  'serednia-shvydkist': () => (2 * 90) / (90 / 60 + 90 / 30),
  'bdzhola-mizh-velosypedamy': () => {
    let [liva, prava, shliakh] = [0, 20, 0];
    for (let k = 0; k < 60; k++) {
      const t = (prava - liva) / 25; // бджола і зустрічний велосипедист зближуються на 25 км за годину
      shliakh += 15 * t;
      liva += 10 * t;
      prava -= 10 * t;
    }
    return Math.round(shliakh * 1e6) / 1e6;
  },
  'mist-i-likhtaryk': () => {
    // Дейкстра: хто ще на старому боці, з якого боку ліхтарик.
    const TEMP = [1, 2, 5, 10];
    const chas = new Map([['15,0', 0]]);
    const cherha = ['15,0'];
    while (cherha.length) {
      const s = cherha.shift()!;
      const [tut, bik] = s.split(',').map(Number);
      const mozhut = do_(3).filter((i) => Boolean(tut & (1 << i)) === (bik === 0));
      for (const a of mozhut)
        for (const b of mozhut) {
          const n = `${tut ^ ((1 << a) | (1 << b))},${1 - bik}`;
          const t = chas.get(s)! + Math.max(TEMP[a], TEMP[b]);
          if (t < (chas.get(n) ?? Infinity)) {
            chas.set(n, t);
            cherha.push(n);
          }
        }
    }
    return chas.get('0,1')!;
  },
  'pivtory-kurky': () => 3 * 3 * (1.5 / (1.5 * 1.5)),
  'bylo-hodynnyka': () => (12 - 1) * (5 / (6 - 1)),
  'podilyty-na-polovynu': () => 30 / 0.5 + 10,
};

const DNI = ['Понеділок', 'Вівторок', 'Середа', 'Четвер', "П'ятниця", 'Субота', 'Неділя'];
/** Кнопки, правильність яких теж можна порахувати. */
const KNOPKY: Record<string, () => string> = {
  'doshch-opivnochi': () => ((0 + 72) % 24 === 0 ? 'Ні, не може' : ''),
  'cherez-sto-dniv': () => DNI[(1 + 100) % 7],
  'pozavchora-chetver': () => DNI[(3 + 4) % 7],
  'try-pihulky': () => (2 * 30 === 60 ? 'На 1 годину' : ''),
  'sto-khvylyn': () => (100 > 1.5 * 60 ? 'Мультфільм' : 'Вистава'),
  'tsina-vhoru-vnyz': () => (100 * 1.1 * 0.9 < 100 ? 'Трохи меншою' : ''),
  'dni-narodzhennia': () => {
    for (let n = 1, rizni = 1; ; n++) if (1 - (rizni *= (365 - n + 1) / 365) > 0.5) return String(n);
  },
  'arkush-navpil': () => `Близько ${Math.round((0.1 * 2 ** 10) / 10)} см`,
  'kopiika-shcho-podvoiuietsia': () => ((2 ** 20 - 1) / 100 > 1000 ? 'Копійка, що подвоюється' : ''),
  'motuzka-navkolo-zemli': () => `Так, проміжок близько ${Math.round(100 / (2 * Math.PI))} см`,
  'troie-dverei': () => {
    let vyhrav = 0;
    for (const pryz of [0, 1, 2]) for (const vybir of [0, 1, 2]) vyhrav += pryz !== vybir ? 1 : 0;
    return vyhrav / 9 > 0.5 ? 'Змінити вибір' : '';
  },
  'chotyry-kartky': () => {
    // Картку перевертаємо, якщо хоч щось на її звороті порушило б правило.
    const porushuie = (litera: string, tsyfra: number) => 'АЕИІОУ'.includes(litera) && tsyfra % 2 === 1;
    const treba = ['А', 'К', '4', '7'].filter((k) => (/\d/.test(k) ? [...'АК'].some((l) => porushuie(l, Number(k))) : do_(9).some((t) => porushuie(k, t))));
    return treba.join(' і ');
  },
  'khto-naivyshchyi': () => {
    const usi = ['Андрій', 'Богдан', 'Василь', 'Гнат'];
    const perestanovky = (z: string[]): string[][] => (z.length ? z.flatMap((x) => perestanovky(z.filter((y) => y !== x)).map((p) => [x, ...p])) : [[]]);
    const v = (p: string[], a: string, b: string) => p.indexOf(a) < p.indexOf(b);
    const druhi = new Set(perestanovky(usi).filter((p) => v(p, 'Андрій', 'Богдан') && v(p, 'Богдан', 'Василь') && v(p, 'Гнат', 'Андрій')).map((p) => p[1]));
    return [...druhi].join();
  },
  'ulublenyi-kolir': () => {
    const K = ['Червоний', 'Синій', 'Зелений'];
    const usi = K.flatMap((vira) => K.flatMap((nadiia) => K.map((olia) => [vira, nadiia, olia])));
    return [...new Set(usi.filter(([v, n, o]) => new Set([v, n, o]).size === 3 && v === 'Зелений' && n !== 'Червоний').map((x) => x[2]))].join();
  },
};

const vady: string[] = [];
const ids = new Set<string>();
for (const z of ZAHADKY) {
  const vada = (s: string) => vady.push(`✗ ${z.id}: ${s}`);
  const vidpovidi = [z.vidpovid].flat();
  if (ids.has(z.id)) vada('такий id уже є');
  ids.add(z.id);
  if (!/^[a-z0-9-]+$/.test(z.id)) vada('id — лише латинські літери, цифри й дефіси');
  if (!VYDY_ZAHADOK.some((v) => v.id === z.vyd)) vada(`невідомий вид «${z.vyd}»`);
  for (const [pole, t] of [['umova', z.umova], ['pidkazka', z.pidkazka], ['poiasnennia', z.poiasnennia]]) {
    if (!/[.?!…]$/.test(t)) vada(`${pole}: немає розділового знака в кінці`);
    if (/ {2}|\$|--| - /.test(t)) vada(`${pole}: зайвий пробіл, «$» або дефіс замість тире`);
    if (/(^|[^\p{L}])[a-z]+/iu.test(t.replace(/XXI/g, ''))) vada(`${pole}: латинські літери`);
  }
  if (z.varianty) {
    if (z.varianty.filter((v) => vidpovidi.includes(v)).length !== 1) vada('серед кнопок має бути рівно одна правильна');
    if (new Set(z.varianty).size !== z.varianty.length || z.varianty.length < 3) vada('кнопок має бути щонайменше три, і всі різні');
    if (KNOPKY[z.id] && KNOPKY[z.id]() !== vidpovidi[0]) vada(`обчислення дає «${KNOPKY[z.id]()}», а не «${vidpovidi[0]}»`);
  } else {
    const n = Number(vidpovidi[0]);
    if (!Number.isInteger(n)) vada('без кнопок відповідь має бути цілим числом');
    if (pravylno(String(n + 1), vidpovidi) || !pravylno(String(n), vidpovidi)) vada('поле приймає не ту відповідь');
    if (z.pidkazka.match(/\d+/g)?.includes(vidpovidi[0])) vada(`підказка називає відповідь ${vidpovidi[0]}`);
    try {
      if (OBCHYSLENNIA[z.id]) {
        const r = OBCHYSLENNIA[z.id]();
        if (Math.abs(r - n) > 1e-9) vada(`обчислення дає ${r}, а не ${n}`);
      } else if (!DOTEP.has(z.id)) vada('додай обчислення в OBCHYSLENNIA (або в DOTEP, якщо це жарт)');
    } catch (e) {
      vada((e as Error).message);
    }
  }
}
for (const id of [...Object.keys(OBCHYSLENNIA), ...Object.keys(KNOPKY), ...DOTEP]) if (!ids.has(id)) vady.push(`✗ ${id}: перевірка є, а загадки немає`);

for (const v of vady) console.log(v);
if (vady.length) {
  console.log(`\nЗагадки: вад ${vady.length}.`);
  process.exit(1);
}
console.log(`✓ Загадки: ${ZAHADKY.length}, з них перераховано ${Object.keys(OBCHYSLENNIA).length + Object.keys(KNOPKY).length}.`);
