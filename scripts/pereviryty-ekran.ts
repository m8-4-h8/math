// Перевірка тренажерів у справжньому браузері: `npm run build`, тоді `npm run test:ekran`.
//
// `npm test` запускає лише генератори, тож не бачить, що саме показує сторінка. Тут граємо у зібраному сайті (dist) у кожен
// тренажер на всіх рівнях і дивимось на екран очима дитини:
// • кожна частина умови (малюнок, текст, вираз, одиниці, кнопки) справді видима й не порожня — і до відповіді, і поруч
//   з розв'язком, і в розборі помилок у кінці гри; на ширині телефона ніщо не вилазить за край картки;
// • на екрані немає сирого TeX («\square», «$»), а формули розібрав KaTeX;
// • два завдання, які на екрані однакові, мають однакову відповідь. Якщо ні — умови не видно («Порівняй дроби.» без дробів).
// Те саме перевіряємо в тесті «Знайди прогалини», де замість поля стоять кнопки, а потім проходимо цю сторінку від вибору
// класів до карти тем.
//
//   npm run test:ekran                                — усі тренажери
//   npm run test:ekran -- 4-klas/drobi 9-klas         — лише ці
//   IHOR=10 npm run test:ekran -- 4-klas/drobi        — більше ігор на рівень (гра — 10 завдань)
//
// Потрібен Chrome: свій можна вказати змінною CHROME=/шлях/до/chrome.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Page } from 'playwright-core';

const DIST = process.env.DIST ?? fileURLToPath(new URL('../dist', import.meta.url));
const IHOR = Number(process.env.IHOR || 3);
const STORINOK = 4;
const BAZA = '/math';

if (!existsSync(`${DIST}/trenazher/index.html`)) {
  console.error('Немає зібраного сайту (dist): спершу `npm run build`.');
  process.exit(1);
}

// ——— Зібраний сайт на вільному порту ———
const TYPY: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json',
};
const server = createServer((zapyt, vidpovid) => {
  let shliakh = decodeURIComponent(new URL(zapyt.url!, 'http://x').pathname);
  shliakh = DIST + (shliakh.startsWith(BAZA) ? shliakh.slice(BAZA.length) : shliakh);
  if (existsSync(shliakh) && statSync(shliakh).isDirectory()) shliakh = `${shliakh.replace(/\/$/, '')}/index.html`;
  if (shliakh.includes('..') || !existsSync(shliakh)) return void vidpovid.writeHead(404).end();
  vidpovid.writeHead(200, { 'content-type': TYPY[extname(shliakh)] ?? 'application/octet-stream' }).end(readFileSync(shliakh));
});
await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
const adresa = `http://127.0.0.1:${(server.address() as { port: number }).port}${BAZA}`;

// ——— Код для сторінки: одна тема, усі рівні ———
interface Rezultat {
  zavdan: number;
  vady: string[];
}
async function hratyTemu({ tema, ihor, test }: { tema: string; ihor: number; test: boolean }): Promise<Rezultat> {
  const tren = [...document.querySelectorAll<any>('math-trenazher')].find((t) => test || t.querySelector(`.tren-tema[data-id="${tema}"]`))! as HTMLElement &
    import('../src/scripts/hra.ts').TrenazherElement;
  if (!tren) return { zavdan: 0, vady: ['теми немає на сторінці «Тренажер»'] };
  if (!test) tren.closest('details')!.open = true;
  const $ = <T extends HTMLElement>(s: string) => tren.querySelector<T>(s)!;
  const vady = new Set<string>();
  const vidpovidiEkrana = new Map<string, string>();
  let zavdan = 0;

  const vydno = (el: Element | null) => {
    const r = el?.getBoundingClientRect();
    return !!r && r.width > 1 && r.height > 1 && el!.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  };
  /** Текст, який справді видно: без прихованих елементів, формула — своїм TeX (бо «1 1/2» і «1/12» дають той самий текст «112»). */
  const tekst = (el: Element | null): string => {
    if (!vydno(el)) return '';
    const kopiia = el!.cloneNode(true) as Element;
    kopiia.querySelectorAll('[hidden]').forEach((x) => x.remove());
    kopiia.querySelectorAll('.katex').forEach((x) => (x.textContent = `⟨${x.querySelector('annotation')?.textContent ?? ''}⟩`));
    return kopiia.textContent!.replace(/[\s\u200b\u2060]+/g, ' ').trim();
  };
  const bezProbiliv = (s: string) => s.replace(/[\s\u200b\u2060]+/g, '');
  /** Чим показане в `el` відрізняється від тексту завдання: '' — нічим. Формули рахуємо, решту звіряємо дослівно. */
  const riznytsia = (el: Element | null, ochikuvano: string) => {
    const vydymo = tekst(el);
    if (!vydymo) return 'не видно';
    const kopiia = el!.cloneNode(true) as Element;
    kopiia.querySelectorAll('svg').forEach((x) => x.remove());
    const formuly = kopiia.querySelectorAll('.katex');
    if (kopiia.querySelector('.katex-error') || /\$|\\[a-z]/i.test(vydymo.replace(/⟨[^⟩]*⟩/g, ''))) return `сирий TeX «${vydymo}»`;
    if (formuly.length < (ochikuvano.match(/\$[^$]+\$/g) || []).length) return `бракує формул: «${vydymo}»`;
    formuly.forEach((x) => x.remove());
    return bezProbiliv(kopiia.textContent!) === bezProbiliv(ochikuvano.replace(/\$[^$]+\$/g, '')) ? '' : `видно не все: «${vydymo}»`;
  };

  // Зерно однакове щоразу, тож і завдання ті самі: перевірка не «блимає».
  let s = 0;
  Math.random = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // Після правильної відповіді тренажер чекає 0,6 с — тут не чекаємо.
  const spravzhnii = ((window as any).__setTimeout ??= window.setTimeout.bind(window));
  window.setTimeout = ((f: () => void, chas = 0) => spravzhnii(f, chas === 600 ? 0 : chas)) as typeof window.setTimeout;
  // «Знайди прогалини» пів секунди після появи завдання не рахує дотиків (подвійне натискання) — і тут не чекаємо.
  let hodynnyk = 0;
  performance.now = () => (hodynnyk += 1000);

  const podiia = (nazva: 'tren-zavdannia' | 'tren-kinets') =>
    new Promise<any>((tak, ni) => {
      const strok = spravzhnii(() => ni(new Error(`події «${nazva}» немає вже 10 с`)), 10_000);
      tren.addEventListener(nazva, (e) => (clearTimeout(strok), tak((e as CustomEvent).detail)), { once: true });
    });

  if (!test) {
    $('.tren-zhodnoi').click();
    $(`.tren-tema[data-id="${tema}"]`).click();
  }
  for (const riven of [1, 2, 3] as const) {
    for (let hra = 0; hra < ihor; hra++) {
      s = riven * 100003 + hra * 977;
      if (!test && !$('.tren-kinets').hidden) $('.tren-nalashtuvannia').click();
      if (!test) $(`.tren-riven[data-kod="${riven}"]`).click();
      let chekaiemo = podiia('tren-zavdannia');
      if (test) void tren.zapustyty({ plan: Array(10).fill({ tema: { id: tema, nazva: tema, shliakh: '' }, riven }), test, varianty: true });
      else $('.tren-hraty').click();
      const zihrani: any[] = [];
      for (let k = 0; k < 10; k++) {
        const z = await chekaiemo;
        chekaiemo = podiia(k < 9 ? 'tren-zavdannia' : 'tren-kinets');
        zihrani.push(z);
        zavdan++;
        const opys = `рівень ${riven}: ${[z.malunok && '[малюнок]', z.pytannia, z.vyraz].filter(Boolean).join(' ').replace(/\n/g, ' ⏎ ')}${z.varianty ? ` [${z.varianty.join(' | ')}]` : ''}`;
        const vada = (shcho: string) => vady.add(`${shcho}\n        ${opys}`);

        const umova = (koly: string) => {
          if (z.malunok && !vydno($('.tren-malunok svg'))) vada(`${koly}, малюнок: не видно`);
          for (const [nazva, ochikuvano, el] of [
            ['текст умови', z.pytannia, $('.tren-pytannia')],
            ['вираз', z.vyraz, $('.tren-vyraz')],
            ['одиниці біля поля', z.varianty ? undefined : z.odynytsi, $('.tren-odynytsi')],
          ] as [string, string | undefined, HTMLElement][]) {
            const r = ochikuvano && riznytsia(el, ochikuvano);
            if (r) vada(`${koly}, ${nazva}: ${r}`);
            else if (ochikuvano && el.getBoundingClientRect().right > tren.getBoundingClientRect().right) vada(`${koly}, ${nazva}: вилазить за край картки`);
          }
          if (z.varianty) {
            const knopky = [...tren.querySelectorAll('.tren-variant')].filter((b) => tekst(b));
            if (knopky.length !== z.varianty.length) vada(`${koly}, кнопки: видно ${knopky.length} з ${z.varianty.length}`);
          } else if (!vydno($('.tren-pole')) || !vydno($('.tren-ok'))) vada(`${koly}, поле для відповіді: не видно`);
        };
        umova('до відповіді');
        if (vydno($('.tren-rozviazok'))) vada('розв’язок видно ще до відповіді');

        // Однаковий екран — однакова відповідь.
        const pravylna = String(Array.isArray(z.vidpovid) ? z.vidpovid[0] : z.vidpovid);
        const knopky = [...tren.querySelectorAll('.tren-variant')].map(tekst).filter(Boolean).sort().join(' | ');
        const maliunok = vydno($('.tren-malunok svg')) ? $('.tren-malunok').innerHTML : '';
        const ekran = [maliunok, tekst($('.tren-pytannia')), tekst($('.tren-forma')), knopky].join('¦');
        const insha = vidpovidiEkrana.get(ekran);
        if (insha !== undefined && insha !== pravylna) vada(`на екрані те саме, а відповіді різні: «${insha}» і «${pravylna}»`);
        vidpovidiEkrana.set(ekran, pravylna);

        // Спершу помиляємось, потім відповідаємо правильно: умова має лишитися поруч з розв'язком. У тесті спроба лише одна.
        const vidpovisty = (v: string | null) => {
          if (z.varianty) {
            const usi = z.varianty.map(String);
            const i = v === null ? usi.findIndex((x: string) => x !== pravylna) : usi.indexOf(v);
            tren.querySelectorAll<HTMLButtonElement>('.tren-variant')[i].click();
          } else {
            $<HTMLInputElement>('.tren-pole').value = v ?? '987654';
            $<HTMLFormElement>('.tren-forma').requestSubmit();
          }
        };
        if (test) {
          vidpovisty(pravylna);
          if (!tren.querySelectorAll('.tren-krapky li')[k].classList.contains('tak')) vada(`правильну відповідь «${pravylna}» не зараховано`);
          continue;
        }
        vidpovisty(null);
        if ($('.tren-dali').hidden && $('.tren-vidhuk').classList.contains('pohano')) vidpovisty(pravylna);
        if (!$('.tren-dali').hidden) {
          umova('поруч з розв’язком');
          $('.tren-dali').click();
        }
      }
      await chekaiemo;
      if ($('.tren-kinets').hidden) {
        vady.add(`рівень ${riven}: після 10 завдань немає підсумку`);
        continue;
      }
      // Розбір помилок: у кожного завдання теж є умова.
      const rozbir = $<HTMLDetailsElement>('.tren-pomylky');
      rozbir.open = true;
      [...rozbir.querySelectorAll('li')].forEach((li, i) => {
        const z = zihrani[i];
        const r = riznytsia(li.firstElementChild, [z.pytannia, z.vyraz].filter(Boolean).join(' '));
        if (r) vady.add(`у розборі помилок: ${r}\n        рівень ${riven}: ${z.pytannia ?? ''} ${z.vyraz ?? ''}`);
        if (z.malunok && !vydno(li.querySelector('svg'))) vady.add(`у розборі помилок не видно малюнка\n        рівень ${riven}: ${z.pytannia}`);
      });
    }
  }
  if (!test) $('.tren-nalashtuvannia').click();
  return { zavdan, vady: [...vady] };
}

// ——— «Знайди прогалини» від початку до кінця ———
/** Проходить сторінку, як дитина; повертає перше, що пішло не так, або null. */
async function proityProhalyny(storinka: Page): Promise<string | null> {
  const vydno = (s: string) => storinka.locator(s).filter({ visible: true });
  const tekst = async (s: string) => (await vydno(s).allTextContents()).join(' ').replace(/\s+/g, ' ').trim();
  const maie = async (shcho: string, umova: boolean | Promise<boolean>) => {
    if (!(await umova)) throw new Error(shcho);
  };
  const natysnuty = async (s: string) => {
    await storinka.waitForTimeout(550);
    await vydno(s).click();
  };
  /** Грає до кінця й рахує завдання: «+» — відповідаємо правильно, інакше «Не знаю». */
  const hratyDoKintsia = (virno: string) =>
    storinka.evaluate(async (virno) => {
      const tren = document.querySelector('math-trenazher')!;
      const $ = <T extends HTMLElement>(s: string) => tren.querySelector<T>(s)!;
      const chekaty = async (umova: () => boolean) => {
        for (let i = 0; i < 400 && !umova(); i++) await new Promise((r) => setTimeout(r, 10));
      };
      let k = 0;
      for (; $('.tren-kinets').hidden && k < 60; k++) {
        await new Promise((r) => setTimeout(r, 550)); // дитина спершу читає: одразу після появи завдання дотики не рахуються
        const z = (window as any).__zavdannia;
        const pravylna = String([z.vidpovid].flat()[0]);
        if (virno[k] !== '+') $('.tren-pokazaty').click();
        else if (z.varianty) tren.querySelectorAll<HTMLButtonElement>('.tren-variant')[z.varianty.map(String).indexOf(pravylna)].click();
        else {
          $<HTMLInputElement>('.tren-pole').value = pravylna;
          $<HTMLFormElement>('.tren-forma').requestSubmit();
        }
        await chekaty(() => (window as any).__zavdannia !== z || !$('.tren-kinets').hidden);
      }
      return k;
    }, virno);
  try {
    await storinka.goto(`${adresa}/prohalyny/`, { waitUntil: 'load' });
    await storinka.evaluate(() => {
      localStorage.clear();
      (window as any).__krokiv = 0;
      document.querySelector('math-trenazher')!.addEventListener('tren-zavdannia', (e) => {
        (window as any).__zavdannia = (e as CustomEvent).detail;
        (window as any).__krokiv++;
      });
    });
    await maie('без класу тест не починається', vydno('.pro-pochaty').isDisabled());
    await vydno('[data-klas="4"]').click();
    await vydno('[data-klas="6"]').click();
    await vydno('.pro-pochaty').click();
    await vydno('.tren-hra').waitFor();
    // Десять тем: вісім правильно, дві — «Не знаю». Потім легші завдання цих двох: одне правильно, друге знову ні.
    await storinka.waitForTimeout(550);
    await vydno('.tren-pokazaty').dblclick();
    await maie(
      'подвійне натискання «Не знаю» перескочило завдання або завершило тест',
      (await vydno('.tren-hra').count()) === 1 && (await storinka.evaluate(() => (window as any).__krokiv === 2)),
    );
    const krokiv = 1 + (await hratyDoKintsia('++++++++-+-'));
    await maie(`у тесті ${krokiv} завдань, а має бути 12`, krokiv === 12);
    await maie(`підсумок: «${await tekst('.tren-rezultat')}»`, (await tekst('.tren-rezultat')).startsWith('Перевірено 10 тем, з них знаєш 8'));
    for (const [stan, n] of [['prohalyna', 1], ['povtoryty', 1]] as const)
      await maie(`у підсумку тем «${stan}» не ${n}`, (await vydno(`.pro-pidsumok .${stan} a`).count()) === n);
    await natysnuty('[data-diia="nazad"]');
    await maie(`карта: «${await tekst('.pro-lichylnyk')}»`, /^Перевірено 10 з \d+ тем/.test(await tekst('.pro-lichylnyk')));
    await storinka.reload({ waitUntil: 'load' });
    await maie('після перезавантаження карта зникла', (await vydno('.pro-karta .pro-spysok a').count()) === 2);
    await vydno('.pro-karta [data-diia="trenuvannia"]').click();
    await vydno('.tren-hra').waitFor();
    await maie('у тренуванні не 10 завдань', (await storinka.locator('.tren-krapky li').count()) === 10);
    await natysnuty('.tren-zavershyty');
    await storinka.waitForTimeout(550);
    await vydno('[data-diia="sterty"]').dblclick();
    await maie('подвійне натискання «Стерти» стирає карту без запитання', (await vydno('.pro-karta').count()) === 1);
    await natysnuty('[data-diia="tak"]');
    await maie('карта не стерлася', (await vydno('.pro-karta').count()) === 0);
    return null;
  } catch (e) {
    return String((e as Error).message).split('\n')[0];
  }
}

// ——— Запуск ———
const chrome = [process.env.CHROME, '/opt/pw-browsers/chromium'].find((p) => p && existsSync(p));
const brauzer = await chromium.launch(chrome ? { executablePath: chrome } : { channel: 'chrome' });
const vidkryty = async (): Promise<Page> => {
  const kontekst = await brauzer.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const storinka = await kontekst.newPage();
  storinka.on('pageerror', (e) => void pomylkyJs.add(e.message));
  storinka.on('console', (m) => void (m.type() === 'error' && pomylkyJs.add(m.text())));
  await storinka.goto(`${adresa}/trenazher/`, { waitUntil: 'load' });
  return storinka;
};
const pomylkyJs = new Set<string>();
const persha = await vidkryty();
const filtr = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const temy = (await persha.$$eval('.tren-tema', (k) => k.map((b) => (b as HTMLElement).dataset.id!))).filter(
  (id) => !filtr.length || filtr.some((f) => id.startsWith(f)),
);
if (!temy.length) throw new Error('Не знайдено жодної теми.');

let zavdan = 0;
let vad = 0;
let temZVadamy = 0;
const hraty = async (storinka: Page, cherha: string[], test = false) => {
  for (let tema = cherha.pop(); tema; tema = cherha.pop()) {
    const r = await storinka
      .evaluate(hratyTemu, { tema, ihor: test ? 1 : IHOR, test })
      .catch((e): Rezultat => ({ zavdan: 0, vady: [`гра зупинилась: ${String(e).split('\n')[0]}`] }));
    zavdan += r.zavdan;
    vad += r.vady.length;
    if (r.vady.length) temZVadamy++;
    if (r.vady.length || filtr.length) console.log(`${r.vady.length ? '✗' : '✓'} ${tema}${test ? ' у тесті' : ''}  (${r.zavdan} завдань)`);
    for (const v of r.vady.slice(0, 5)) console.log(`    ${v}`);
    if (r.vady.length > 5) console.log(`    … і ще ${r.vady.length - 5}`);
  }
};
const storinky = [persha, ...(await Promise.all(Array.from({ length: STORINOK - 1 }, vidkryty)))];
const cherha = temy.toReversed();
await Promise.all(storinky.map((s) => hraty(s, cherha)));
const cherhaTestu = temy.toReversed();
await Promise.all(storinky.map((s) => s.goto(`${adresa}/prohalyny/`, { waitUntil: 'load' }).then(() => hraty(s, cherhaTestu, true))));
const vadaStorinky = filtr.length ? null : await proityProhalyny(persha);
if (vadaStorinky) {
  vad++;
  console.log(`✗ сторінка «Знайди прогалини»: ${vadaStorinky}`);
}
for (const p of pomylkyJs) console.log(`✗ помилка на сторінці: ${p}`);
console.log(
  `\n${temy.length} тренажерів, ${zavdan} завдань на екрані. ` +
    (vad || pomylkyJs.size ? `Вад: ${vad} у ${temZVadamy} тренажерах, помилок сторінки: ${pomylkyJs.size}.` : 'Усі умови видно.'),
);
await brauzer.close();
server.close();
process.exit(vad || pomylkyJs.size ? 1 : 0);
