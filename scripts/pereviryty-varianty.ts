// Автоперевірка сторінки «Знайди прогалини»: `npm run test:varianty` (іде й у складі `npm test`).
//
// 1. Варіанти відповіді (src/trenazhery/varianty.ts) для кожного генератора на кожному рівні:
//    • варіантів чотири, усі різні, правильний рівно один — звіряємо так само, як відповідь, вписану в поле;
//    • формули на кнопках розбирає KaTeX, немає «NaN» тощо, а умова без вказівки «запиши так…» лишилася цілою;
//    • правильна відповідь не стоїть щоразу посередині між неправильними: інакше її легко вгадати.
// 2. Карта тем (src/scripts/karta-znan.ts): коли тема стає прогалиною, які теми бере тест, повторення й тренування.
//
//   npm run test:varianty                      — перевірити все
//   npm run test:varianty -- 5-klas/vidsotky   — лише варіанти цієї теми, з прикладами, щоб перечитати очима
import { deepStrictEqual as odnakovo, ok as pravda } from 'node:assert';
import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import katex from 'katex';
import { pravylno } from '../src/scripts/perevirka.ts';
import {
  chytatyKartu,
  novyiStan,
  planTrenuvannia,
  stertyKartu,
  temyDliaPovtorennia,
  temyDliaTestu,
  zapamiataty,
  type Karta,
  type Stan,
} from '../src/scripts/karta-znan.ts';
import { stvorytyVypadok } from '../src/trenazhery/dopomoha.ts';
import type { Henerator, Riven, TrenZavdannia } from '../src/trenazhery/dopomoha.ts';
import { bezVkazivky, variantyVidpovidi } from '../src/trenazhery/varianty.ts';

const PAPKA = fileURLToPath(new URL('../src/trenazhery/', import.meta.url));
const SPROB = 50;
const filtr = process.argv.slice(2).filter((a) => !a.startsWith('-'));
let pomylok = 0;

// ——— 1. Варіанти відповіді ———

/** «$-1\frac{2}{3}$» → «−1 2/3»: кнопка так, як її вписали б у поле. */
const yakVvid = (knopka: string) =>
  knopka.replace(/\$/g, '').replace(/(\d)?\\frac\{(\d+)\}\{(\d+)\}/g, (_, tsile, n, d) => `${tsile ? tsile + ' ' : ''}${n}/${d}`).replace(/^-/, '−');

/** Помилки варіантів одного завдання; `null` — варіантів для нього немає, і в тесті буде поле. */
function perevirytyVarianty(z: TrenZavdannia, klas: number, zerno: number): { pomylky: string[]; varianty: string[]; mistse: number } | null {
  const v = variantyVidpovidi(z, klas, stvorytyVypadok(zerno));
  if (!v) return null;
  const { varianty, pravylnyi } = v;
  const pomylky: string[] = [];
  if (varianty.length !== 4 || new Set(varianty).size !== 4) pomylky.push('має бути чотири різні варіанти');
  const vidpovidi = (Array.isArray(z.vidpovid) ? z.vidpovid : [z.vidpovid]).map(String);
  const virni = varianty.filter((k) => pravylno(yakVvid(k), vidpovidi) || z.perevirka?.(yakVvid(k)));
  if (virni.length !== 1 || virni[0] !== pravylnyi) pomylky.push(`правильних варіантів ${virni.length}, а має бути 1 («${pravylnyi}»)`);
  for (const k of varianty) {
    if (/NaN|undefined|Infinity|null|\[object/.test(k)) pomylky.push(`підозрілий варіант «${k}»`);
    for (const [, tex] of k.matchAll(/\$([^$]+)\$/g)) {
      try {
        katex.renderToString(tex, { throwOnError: true });
      } catch {
        pomylky.push(`KaTeX не розбирає «${k}»`);
      }
    }
  }
  if (z.pytannia) {
    const p = bezVkazivky(z.pytannia);
    if (!p.trim() || (p.match(/\$/g) ?? []).length % 2) pomylky.push(`з умови «${z.pytannia}» лишилося «${p}»`);
  }
  // Яка за величиною правильна відповідь серед чотирьох чисел: 0 — найменша, 3 — найбільша.
  const chysla = varianty.map((k) => Number(k.replace(/[\s\u00a0\u202f](?=\d{3}(?!\d))/g, '').replace('−', '-').replace(',', '.').match(/^-?\d+(?:\.\d+)?/)?.[0]));
  const pravylne = chysla[varianty.indexOf(pravylnyi)];
  return { pomylky, varianty, mistse: chysla.some(Number.isNaN) ? -1 : chysla.filter((x) => x < pravylne).length };
}

const ids = readdirSync(PAPKA, { withFileTypes: true })
  .filter((f) => f.isDirectory() && /^\d+-klas$/.test(f.name))
  .flatMap((f) => readdirSync(PAPKA + f.name).filter((n) => n.endsWith('.ts')).map((n) => `${f.name}/${n.replace(/\.ts$/, '')}`))
  .filter((id) => !filtr.length || filtr.some((f) => id.startsWith(f)))
  .sort((a, b) => parseInt(a, 10) - parseInt(b, 10) || a.localeCompare(b));
const mistsia = [0, 0, 0, 0];
const bezVariantiv: string[] = [];
let zavdan = 0;
for (const id of ids) {
  const h: Henerator = (await import(pathToFileURL(`${PAPKA}${id}.ts`).href)).default;
  const pomylky = new Set<string>();
  let vpysaty = 0;
  let pole = 0;
  for (const riven of [1, 2, 3] as Riven[]) {
    for (let i = 0; i < SPROB; i++) {
      const zerno = riven * 100003 + i;
      const z = h.zavdannia(stvorytyVypadok(zerno), riven);
      if (z.varianty) continue; // свої кнопки перевіряє pereviryty-trenazhery.ts
      vpysaty++;
      const umova = [z.pytannia, z.vyraz].filter(Boolean).join(' ').replace(/\n/g, ' ⏎ ');
      let v: ReturnType<typeof perevirytyVarianty>;
      try {
        v = perevirytyVarianty(z, parseInt(id, 10), zerno);
      } catch (e) {
        pomylky.add(`виняток: ${(e as Error).stack?.split('\n').slice(0, 2).join(' ')}\n      ${umova}`);
        continue;
      }
      if (!v) pole++;
      else {
        for (const p of v.pomylky) pomylky.add(`${p}: ${v.varianty.join(' | ')}\n      рівень ${riven}: ${umova} → ${[z.vidpovid].flat()[0]}`);
        if (v.mistse >= 0) mistsia[v.mistse]++;
      }
      if (filtr.length && i < 5) console.log(`  рівень ${riven}: ${umova} → ${[z.vidpovid].flat()[0]}\n      ${v ? v.varianty.join('  |  ') : 'поле: варіантів немає'}`);
    }
  }
  zavdan += vpysaty;
  if (pole > vpysaty / 4) bezVariantiv.push(id);
  pomylok += pomylky.size;
  if (pomylky.size) console.log(`✗ ${id}`);
  for (const p of [...pomylky].slice(0, 5)) console.log(`    ${p}`);
  if (pomylky.size > 5) console.log(`    … і ще ${pomylky.size - 5}`);
}
const usioho = mistsia.reduce((a, b) => a + b, 0);
if (!filtr.length && mistsia.some((n) => n < usioho * 0.15)) {
  pomylok++;
  console.log(`✗ правильну відповідь можна вгадати за величиною: від найменшої до найбільшої ${mistsia.join(', ')}`);
}
if (bezVariantiv.length) console.log(`У тесті часто буде поле замість варіантів: ${bezVariantiv.join(', ')}`);

// ——— 2. Карта тем ———

function perevirka(nazva: string, f: () => void) {
  try {
    f();
  } catch (e) {
    pomylok++;
    console.log(`✗ карта тем: ${nazva}\n    ${(e as Error).message.replace(/\n/g, '\n    ')}`);
  }
}
if (!filtr.length) {
  // «2+» — на середньому рівні правильно, «1−» — на легкому помилка.
  const stan = (vidpovidi: string, buv?: Stan) => novyiStan(vidpovidi.split(' ').filter(Boolean).map((v) => ({ riven: Number(v[0]), virno: v[1] === '+' })), buv);
  for (const [vidpovidi, buv, treba] of [
    ['2+', undefined, 'znaiu'],
    ['2− 1+', undefined, 'povtoryty'],
    ['2− 1−', undefined, 'prohalyna'],
    ['2−', undefined, 'povtoryty'], // тест завершили раніше, легшого завдання ще не було
    ['2−', 'znaiu', 'povtoryty'],
    ['2−', 'prohalyna', 'prohalyna'],
    ['1+', undefined, undefined], // саме легке завдання ще не доводить, що тема відома
    ['1+', 'prohalyna', 'povtoryty'],
    ['1+ 2+', 'prohalyna', 'znaiu'],
    ['1− 2−', 'povtoryty', 'prohalyna'],
    ['1−', undefined, 'povtoryty'],
    ['3−', 'znaiu', 'znaiu'], // складний рівень вищий за те, що має знати кожен
    ['3+', undefined, 'znaiu'],
    ['2+ 2−', 'povtoryty', 'povtoryty'],
    ['2+ 2− 2+', 'prohalyna', 'znaiu'],
  ] as [string, Stan | undefined, Stan | undefined][])
    perevirka(`${vidpovidi} (було: ${buv ?? 'не перевіряли'})`, () => odnakovo(stan(vidpovidi, buv), treba));

  // Три класи по 12 тем у трьох розділах.
  const temy = [5, 6, 7].flatMap((klas) => Array.from({ length: 12 }, (_, i) => ({ id: `${klas}-klas/tema-${i}`, klas, rozdil: `Розділ ${(i % 3) + 1}` })));
  const lichyty = <T>(spysok: T[], kluch: (x: T) => unknown) => [...spysok.reduce((m, x) => m.set(kluch(x), (m.get(kluch(x)) ?? 0) + 1), new Map<unknown, number>()).values()].sort();
  for (let zerno = 1; zerno <= 30; zerno++) {
    const r = stvorytyVypadok(zerno);
    const karta: Karta = Object.fromEntries(temy.filter((t) => t.klas < 7).map((t, i) => [t.id, [(['znaiu', 'povtoryty', 'prohalyna'] as Stan[])[i % 3], 100 + i]]));
    perevirka('тест порівну бере класи й розділи, від молодших до старших', () => {
      const t = temyDliaTestu(temy, {}, 9, r);
      odnakovo(lichyty(t, (x) => x.klas), [3, 3, 3]);
      odnakovo(lichyty(t, (x) => x.klas + x.rozdil), Array(9).fill(1));
      odnakovo(t, temy.filter((x) => t.includes(x)));
    });
    perevirka('тест починає з неперевірених тем, далі ті, що перевіряли найдавніше', () => {
      const t = temyDliaTestu(temy, karta, 20, r).map((x) => x.id);
      odnakovo(t.length, 20);
      for (const x of temy.filter((x) => x.klas === 7)) pravda(t.includes(x.id), `немає ${x.id}`);
      odnakovo(t.filter((id) => karta[id]).map((id) => karta[id][1]), [100, 101, 102, 103, 104, 105, 106, 107]);
      odnakovo(temyDliaTestu(temy.slice(0, 4), {}, 10, r).length, 4);
    });
    perevirka('повторення порівну бере класи', () => {
      odnakovo(lichyty(temyDliaPovtorennia(temy, 9, r), (x) => x.klas), [3, 3, 3]);
      odnakovo(temyDliaPovtorennia(temy.slice(0, 2), 10, r).length, 10);
      odnakovo(temyDliaPovtorennia([], 10, r), []);
    });
    perevirka('тренування: п’ять слабких тем, спершу прогалини, кожна починається з легкого рівня', () => {
      const plan = planTrenuvannia(temy, karta, 10);
      odnakovo(plan.map((x) => karta[x.tema.id][0]), Array(10).fill('prohalyna'));
      odnakovo(plan.map((x) => x.riven), [1, 1, 1, 1, 1, 2, 2, 2, 2, 2]);
      odnakovo(plan.slice(0, 5).map((x) => x.tema), plan.slice(5).map((x) => x.tema));
      odnakovo(planTrenuvannia(temy, {}, 10), []);
    });
  }

  perevirka('карта зберігається, стирається й не ламається від чужих даних', () => {
    const skhovyshche = new Map<string, string>();
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: { getItem: (k: string) => skhovyshche.get(k) ?? null, setItem: (k: string, v: string) => void skhovyshche.set(k, v) },
    });
    zapamiataty('5-klas/a', 'prohalyna');
    zapamiataty('6-klas/b', 'znaiu');
    zapamiataty('6-klas/b', undefined);
    odnakovo(Object.entries(chytatyKartu()).map(([id, [s]]) => [id, s]), [['5-klas/a', 'prohalyna'], ['6-klas/b', 'znaiu']]);
    stertyKartu(['5-klas/a']);
    odnakovo(Object.keys(chytatyKartu()), ['6-klas/b']);
    for (const dani of ['{"5-klas/a":"?","5-klas/b":["шось",1]}', 'null', 'не JSON']) {
      skhovyshche.set('math-karta', dani);
      odnakovo(Object.keys(chytatyKartu()).filter((id) => id.startsWith('5-klas')), []);
    }
  });
}

console.log(`Варіанти відповіді: ${ids.length} генераторів, ${zavdan} завдань. ` + (pomylok ? `Помилок: ${pomylok}` : 'Помилок немає.'));
process.exit(pomylok ? 1 : 0);
