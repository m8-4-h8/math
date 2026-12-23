// Перевірка «Задачі дня» на роки вперед: `npm run test:zadacha` (іде й у складі `npm test`).
//
// Відповідь кожної задачі шукаємо тут наново й іншим способом, ніж генератор: повним перебором, а для роботів — за текстом
// їхніх слів, як його бачить дитина. Перевіряємо, що розв'язок один (або всі відомі), що підказки доводять до кінця і що
// та сама задача не трапляється двічі за два місяці.
//
//   npm run test:zadacha                  — рік від POCHATOK (кілька секунд)
//   ROKIV=10 npm run test:zadacha         — десять років: запускай після кожної зміни генератора
//   npm run test:zadacha -- 2026-12-23    — показати обидві задачі цього дня
import { chysloMisiatsia, cherezDniv, denTyzhnia, pidpysDnia } from '../src/zadacha-dnia/dni.ts';
import { khodyty, shliakh, type Perelyvannia } from '../src/zadacha-dnia/perelyvannia.ts';
import { ROBOTY, tekstTverdzhennia, type Roboty } from '../src/zadacha-dnia/roboty.ts';
import type { Shyfr } from '../src/zadacha-dnia/shyfr.ts';
import { prochytaty, usiMistsia, type Sirnyky, type Znachok } from '../src/zadacha-dnia/sirnyky.ts';
import { nastupnyiKrok, type Sudoku } from '../src/zadacha-dnia/sudoku.ts';
import { rozviazatySvitliachkiv, type Svitliachky } from '../src/zadacha-dnia/svitliachky.ts';
import type { Riven } from '../src/zadacha-dnia/vydy.ts';
import { zadachaDnia, type Zadachi } from '../src/zadacha-dnia/zadacha.ts';
import { poiasnytyZnaky, type Znaky } from '../src/zadacha-dnia/znaky.ts';

const maie = (umova: unknown, shcho: string) => {
  if (!umova) throw new Error(shcho);
};
const rivni = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// ——— Судоку: повний перебір, без жодної «логіки» ———
function sudoku(z: Sudoku) {
  const { n } = z;
  const stan = [...z.dano];
  const usi: number[][] = [];
  const mozhna = (i: number, c: number) => {
    for (let j = 0; j < n * n; j++) {
      if (j === i || stan[j] !== c) continue;
      const [r1, s1, r2, s2] = [Math.floor(i / n), i % n, Math.floor(j / n), j % n];
      if (r1 === r2 || s1 === s2 || (Math.floor(r1 / z.blokR) === Math.floor(r2 / z.blokR) && Math.floor(s1 / z.blokS) === Math.floor(s2 / z.blokS))) return false;
    }
    return true;
  };
  z.dano.forEach((c, i) => maie(!c || mozhna(i, c), 'дані цифри сперечаються'));
  const dali = () => {
    const i = stan.indexOf(0);
    if (i < 0) return void usi.push([...stan]);
    for (let c = 1; c <= n && usi.length < 2; c++) {
      if (!mozhna(i, c)) continue;
      stan[i] = c;
      dali();
      stan[i] = 0;
    }
  };
  dali();
  maie(usi.length === 1, `розв'язків не один`);
  maie(rivni(usi[0], z.rozviazok), 'розв\'язок не той');
  const zaPidkazkamy = [...z.dano];
  for (let k = nastupnyiKrok(z, zaPidkazkamy); k; k = nastupnyiKrok(z, zaPidkazkamy)) zaPidkazkamy[k.i] = k.tsyfra;
  maie(rivni(zaPidkazkamy, z.rozviazok), 'підказки не доводять до кінця');
  maie(z.dano.filter((c) => !c).length >= 8, 'порожніх клітинок замало');
}

// ——— Переливання: пошук углиб з обмеженням кількості ходів ———
function perelyvannia(z: Perelyvannia) {
  maie(!z.pochatok.includes(z.tsil), 'потрібна кількість є вже від початку');
  const k = z.mistkist;
  const krok = (s: number[]) => {
    const r: number[][] = [];
    k.forEach((_, i) => {
      if (z.kran) r.push(s.map((x, m) => (m === i ? k[i] : x)), s.map((x, m) => (m === i ? 0 : x)));
      k.forEach((_, j) => {
        if (i === j) return;
        const razom = s[i] + s[j];
        r.push(s.map((x, m) => (m === j ? Math.min(razom, k[j]) : m === i ? razom - Math.min(razom, k[j]) : x)));
      });
    });
    return r;
  };
  let front = new Set([z.pochatok.join()]);
  const bulo = new Set(front);
  let khodiv = 0;
  for (; ![...front].some((s) => s.split(',').map(Number).includes(z.tsil)); khodiv++) {
    maie(front.size, 'відміряти неможливо');
    front = new Set([...front].flatMap((s) => krok(s.split(',').map(Number)).map((x) => x.join())).filter((s) => !bulo.has(s)));
    front.forEach((s) => bulo.add(s));
  }
  maie(khodiv === z.naimenshe, `найменше ходів ${khodiv}, а записано ${z.naimenshe}`);
  const kinets = shliakh(z, z.pochatok)!.reduce((s, x) => khodyty(z, s, x), z.pochatok);
  maie(kinets.includes(z.tsil), 'показаний шлях не приводить до відповіді');
}

// ——— Знаки: рахує сам JavaScript ———
function znaky(z: Znaky, den: string) {
  maie(z.tsil === chysloMisiatsia(den), 'число не з дати');
  const js = { '+': '+', '−': '-', '·': '*', ':': '/' };
  let usi: string[][] = [[]];
  for (let i = 1; i < z.chysla.length; i++) usi = usi.flatMap((p) => z.znaky.map((x) => [...p, x]));
  const virni = usi.filter((p) => Math.abs(new Function(`return ${z.chysla.map((c, i) => (i ? js[p[i - 1] as '+'] : '') + c).join('')}`)() - z.tsil) < 1e-9);
  maie(virni.length >= 1 && virni.length <= 2, `способів ${virni.length}`);
  maie(rivni(virni.map(String).sort(), z.rozviazky.map(String).sort()), 'способи не збігаються з перебором');
  for (const r of z.rozviazky)
    for (const riadok of poiasnytyZnaky(z.chysla, r))
      for (const [, liva, prava] of riadok.matchAll(/(\d+(?: [+−·:] \d+)+) = (\d+)/g))
        maie(new Function(`return ${liva.replace(/[−·:]/g, (c) => js[c as '+'])}`)() === Number(prava), `хибна рівність у поясненні: ${liva} = ${prava}`);
}

// ——— Шифр ———
function shyfr(z: Shyfr) {
  const pidkhodyt = (s: string) =>
    new Set(s).size === z.dovzhyna &&
    [...s].every((c) => z.tsyfry.includes(Number(c))) &&
    z.sproby.every((x) => {
      let tochno = 0;
      let ye = 0;
      x.tsyfry.forEach((c, i) => {
        if (s[i] === String(c)) tochno++;
        else if (s.includes(String(c))) ye++;
      });
      return tochno === x.tochno && ye === x.maizhe;
    });
  const usi: string[] = [];
  for (let i = 0; i < 10 ** z.dovzhyna; i++) {
    const s = String(i).padStart(z.dovzhyna, '0');
    if (pidkhodyt(s)) usi.push(s);
  }
  maie(rivni(usi, [z.vidpovid.join('')]), `підходять шифри: ${usi.join(', ')}`);
}

// ——— Світлячки: відстань до «усі світяться» пошуком ушир ———
const vidstani: Record<number, Int8Array> = {};
function tablytsia(n: number) {
  if (vidstani[n]) return vidstani[n];
  const d = new Int8Array(1 << (n * n)).fill(-1);
  const usi = d.length - 1;
  d[usi] = 0;
  for (let front = [usi], k = 1; front.length; k++) {
    const dali: number[] = [];
    for (const s of front)
      for (let r = 0; r < n; r++)
        for (let c = 0; c < n; c++) {
          let t = s;
          for (const [x, y] of [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) if (x >= 0 && y >= 0 && x < n && y < n) t ^= 1 << (x * n + y);
          if (d[t] < 0) {
            d[t] = k;
            dali.push(t);
          }
        }
    front = dali;
  }
  return (vidstani[n] = d);
}
function svitliachky(z: Svitliachky) {
  const kod = z.pochatok.reduce((m, x, i) => (x ? m | (1 << i) : m), 0);
  maie(tablytsia(z.n)[kod] === z.naimenshe && z.naimenshe > 1, `найменше дотиків ${tablytsia(z.n)[kod]}, а записано ${z.naimenshe}`);
  maie(rozviazatySvitliachkiv(z.n, z.pochatok)?.length === z.naimenshe, 'підказка веде довшим шляхом');
}

// ——— Роботи: розуміємо слова з тексту ———
function roboty(z: Roboty) {
  const nazvy = z.khto.map((r) => ROBOTY[r].nazva);
  const kazhe = z.slova.map((t, i) => tekstTverdzhennia(z.khto, t, i));
  const ORUDNYI: Record<string, string> = { Червоним: 'Червоний', Синім: 'Синій', Зеленим: 'Зелений', Жовтим: 'Жовтий' };
  const SKILKY: Record<string, number> = { один: 1, двоє: 2, троє: 3, четверо: 4 };
  const pravda = (s: string, ya: number, chesni: boolean[]) => {
    const c = (nazva: string) => {
      maie(nazvy.includes(nazva), `«${s}» — про робота, якого немає`);
      return chesni[nazvy.indexOf(nazva)];
    };
    const brekhuniv = chesni.filter((x) => !x).length;
    let m;
    if ((m = s.match(/^(\S+) (каже правду|бреше)\.$/))) return c(m[1]) === (m[2] !== 'бреше');
    if ((m = s.match(/^Ми (?:з|із) (\S+) (однакові|різні)\.$/))) return (chesni[ya] === c(ORUDNYI[m[1]])) === (m[2] === 'однакові');
    if ((m = s.match(/^(\S+) і (\S+) (однакові|різні)\.$/))) return (c(m[1]) === c(m[2])) === (m[3] === 'однакові');
    if ((m = s.match(/^Серед нас рівно (\S+) брехун(ів)?\.$/))) return brekhuniv === SKILKY[m[1]];
    if (s === 'Серед нас є хоч один брехун.') return brekhuniv > 0;
    throw new Error(`незрозумілі слова: «${s}»`);
  };
  const n = kazhe.length;
  const usi: boolean[][] = [];
  for (let m = 0; m < 1 << n; m++) {
    const chesni = kazhe.map((_, i) => Boolean(m & (1 << i)));
    if (kazhe.every((s, i) => pravda(s, i, chesni) === chesni[i])) usi.push(chesni);
  }
  maie(rivni(usi, [z.vidpovid]), `відповідей ${usi.length}`);
  maie(new Set(kazhe).size === n, 'двоє кажуть те саме');
  // Останнє, що пояснення каже про кожного робота після «Отже, …», має збігатися з відповіддю.
  const p = z.poiasnennia;
  const povorot = p.findIndex((x) => x.endsWith('Так не буває.'));
  maie(povorot > 0, 'пояснення не доходить до суперечності');
  const vysnovky = p.slice(povorot + 1).map((x) => x.replace(/«[^»]*»/g, '')).join(' ');
  z.vidpovid.forEach((v, i) => maie(vysnovky.includes(`${nazvy[i]} ${v ? 'каже правду' : 'бреше'}`), `пояснення нічого не каже про робота «${nazvy[i]}»`));
}

// ——— Сірники: рівність читаємо з картинки, а не з рядка ———
const NA_KARTYNTSI = [
  [1, 1, 1, 1, 1, 1, 0], [0, 1, 1, 0, 0, 0, 0], [1, 1, 0, 1, 1, 0, 1], [1, 1, 1, 1, 0, 0, 1], [0, 1, 1, 0, 0, 1, 1],
  [1, 0, 1, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1, 1], [1, 1, 1, 0, 0, 0, 0], [1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 0, 1, 1],
].map((x) => x.join(''));
function sirnyky(z: Sirnyky) {
  const lezhat = (stan: Znachok[]) => stan.map((g) => (g.typ === 'tsyfra' ? [...'abcdefg'] : [...'hv']).map((m) => (g.ye.includes(m) ? 1 : 0)));
  const virna = (l: number[][]) => {
    let js = '';
    for (const [i, g] of z.pochatok.entries()) {
      if (g.typ === 'rivno') js += '===';
      else if (g.typ === 'znak') {
        if (!l[i][0]) return false;
        js += l[i][1] ? '+' : '-';
      } else {
        const c = NA_KARTYNTSI.indexOf(l[i].join(''));
        if (c < 0) return false;
        js += c;
      }
    }
    js = js.replace(/\b0+(?=\d)/g, '');
    return new Function(`return ${js}`)() as boolean;
  };
  const l = lezhat(z.pochatok);
  maie(!virna(l), 'рівність правильна від початку');
  maie(prochytaty(z.pochatok), 'початкову рівність не прочитати');
  const mistsia = z.pochatok.flatMap((g, n) => usiMistsia(g).map((_, k) => [n, k]));
  const virni: string[] = [];
  for (const [a, b] of mistsia)
    for (const [c, d] of mistsia) {
      if (!l[a][b] || l[c][d]) continue;
      l[a][b] = 0;
      l[c][d] = 1;
      if (virna(l)) virni.push(JSON.stringify(l));
      l[a][b] = 1;
      l[c][d] = 0;
    }
  maie(rivni(virni, [JSON.stringify(lezhat(z.kinets))]), `способів ${virni.length}`);
}

// ——— Запуск ———
const PEREVIRKY: { [V in keyof Zadachi]: (z: Zadachi[V], den: string) => void } = { sudoku, perelyvannia, znaky, shyfr, svitliachky, roboty, sirnyky };

maie(denTyzhnia('2026-12-21') === 0 && pidpysDnia('2026-12-23') === 'середа, 23 грудня', 'дні тижня зсунулися');
maie(cherezDniv('2026-12-31', 1) === '2027-01-01' && cherezDniv('2028-03-01', -1) === '2028-02-29', 'дні рахуються неправильно');

const [odyn] = process.argv.slice(2);
if (odyn) {
  for (const riven of [1, 2] as const) console.log(pidpysDnia(odyn), `рівень ${riven}:`, JSON.stringify(zadachaDnia(odyn, riven), null, 1));
  process.exit();
}

// Дні сталі, а не «від сьогодні»: інакше перевірка могла б раптом упасти в чужому PR.
const POCHATOK = '2026-12-21';
const DNIV = Number(process.env.ROKIV || 1) * 365;
const vady: string[] = [];
const ostannia = new Map<string, number>();
const naidovshe: Record<string, number> = {};
for (let k = 0; k < DNIV; k++) {
  const den = cherezDniv(POCHATOK, k);
  for (const riven of [1, 2] as Riven[]) {
    try {
      const t = performance.now();
      const { vyd, dani } = zadachaDnia(den, riven);
      naidovshe[vyd] = Math.max(naidovshe[vyd] ?? 0, performance.now() - t);
      maie(rivni(dani, zadachaDnia(den, riven).dani), 'другого разу того самого дня вийшла інша задача');
      (PEREVIRKY[vyd] as (z: unknown, den: string) => void)(dani, den);
      const kliuch = `${vyd}/${riven}/${JSON.stringify(dani)}`;
      maie(k - (ostannia.get(kliuch) ?? -Infinity) > 60, `така сама задача вже була ${k - ostannia.get(kliuch)!} днів тому`);
      ostannia.set(kliuch, k);
    } catch (e) {
      vady.push(`✗ ${den} (${pidpysDnia(den)}), рівень ${riven}: ${(e as Error).message}`);
    }
  }
}
for (const v of vady.slice(0, 20)) console.log(v);
if (vady.length) {
  console.log(`\n«Задача дня»: вад ${vady.length}.`);
  process.exit(1);
}
console.log(`✓ «Задача дня»: ${ostannia.size} різних задач на ${DNIV} днів, у кожної перевірено розв'язок. Найдовше складалася ${Math.round(Math.max(...Object.values(naidovshe)))} мс.`);
