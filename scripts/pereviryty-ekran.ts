// Перевірка тренажерів у справжньому браузері: `npm run build`, тоді `npm run test:ekran`.
//
// `npm test` запускає лише генератори, тож не бачить, що саме показує сторінка. Тут граємо у зібраному сайті (dist) у кожен
// тренажер на всіх рівнях і дивимось на екран очима дитини:
// • кожна частина умови (малюнок, текст, вираз, одиниці, кнопки) справді видима й не порожня — і до відповіді, і поруч
//   з розв'язком, і в розборі помилок у кінці гри; на ширині телефона ніщо не вилазить за край картки;
// • на екрані немає сирого TeX («\square», «$»), а формули розібрав KaTeX;
// • два завдання, які на екрані однакові, мають однакову відповідь. Якщо ні — умови не видно («Порівняй дроби.» без дробів).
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
const adresa = `http://127.0.0.1:${(server.address() as { port: number }).port}${BAZA}/trenazher/`;

// ——— Код для сторінки: одна тема, усі рівні ———
interface Rezultat {
  zavdan: number;
  vady: string[];
}
async function hratyTemu({ tema, ihor }: { tema: string; ihor: number }): Promise<Rezultat> {
  const tren = [...document.querySelectorAll<HTMLElement>('math-trenazher')].find((t) => t.querySelector(`.tren-tema[data-id="${tema}"]`))!;
  if (!tren) return { zavdan: 0, vady: ['теми немає на сторінці «Тренажер»'] };
  tren.closest('details')!.open = true;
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

  const nastupne = () =>
    new Promise<any>((tak, ni) => {
      const strok = spravzhnii(() => ni(new Error('завдання не з’явилося за 10 с')), 10_000);
      tren.addEventListener('tren-zavdannia', (e) => (clearTimeout(strok), tak((e as CustomEvent).detail)), { once: true });
    });

  $('.tren-zhodnoi').click();
  $(`.tren-tema[data-id="${tema}"]`).click();
  for (const riven of [1, 2, 3]) {
    for (let hra = 0; hra < ihor; hra++) {
      s = riven * 100003 + hra * 977;
      if (!$('.tren-kinets').hidden) $('.tren-nalashtuvannia').click();
      $(`.tren-riven[data-kod="${riven}"]`).click();
      let chekaiemo = nastupne();
      $('.tren-hraty').click();
      const zihrani: any[] = [];
      for (let k = 0; k < 10; k++) {
        const z = await chekaiemo;
        chekaiemo = k < 9 ? nastupne() : Promise.resolve();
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

        // Спершу помиляємось, потім відповідаємо правильно: умова має лишитися поруч з розв'язком.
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
  $('.tren-nalashtuvannia').click();
  return { zavdan, vady: [...vady] };
}

// ——— Запуск ———
const chrome = [process.env.CHROME, '/opt/pw-browsers/chromium'].find((p) => p && existsSync(p));
const brauzer = await chromium.launch(chrome ? { executablePath: chrome } : { channel: 'chrome' });
const vidkryty = async (): Promise<Page> => {
  const kontekst = await brauzer.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const storinka = await kontekst.newPage();
  storinka.on('pageerror', (e) => void pomylkyJs.add(e.message));
  storinka.on('console', (m) => void (m.type() === 'error' && pomylkyJs.add(m.text())));
  await storinka.goto(adresa, { waitUntil: 'load' });
  return storinka;
};
const pomylkyJs = new Set<string>();
const persha = await vidkryty();
const filtr = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const temy = (await persha.$$eval('.tren-tema', (k) => k.map((b) => (b as HTMLElement).dataset.id!))).filter(
  (id) => !filtr.length || filtr.some((f) => id.startsWith(f)),
);
if (!temy.length) throw new Error('Не знайдено жодної теми.');

let nomer = 0;
let zavdan = 0;
let vad = 0;
let temZVadamy = 0;
const hraty = async (storinka: Page) => {
  while (nomer < temy.length) {
    const tema = temy[nomer++];
    const r = await storinka
      .evaluate(hratyTemu, { tema, ihor: IHOR })
      .catch((e): Rezultat => ({ zavdan: 0, vady: [`гра зупинилась: ${String(e).split('\n')[0]}`] }));
    zavdan += r.zavdan;
    vad += r.vady.length;
    if (r.vady.length) temZVadamy++;
    if (r.vady.length || filtr.length) console.log(`${r.vady.length ? '✗' : '✓'} ${tema}  (${r.zavdan} завдань)`);
    for (const v of r.vady.slice(0, 5)) console.log(`    ${v}`);
    if (r.vady.length > 5) console.log(`    … і ще ${r.vady.length - 5}`);
  }
};
const storinky = [persha, ...(await Promise.all(Array.from({ length: STORINOK - 1 }, vidkryty)))];
await Promise.all(storinky.map(hraty));
for (const p of pomylkyJs) console.log(`✗ помилка на сторінці: ${p}`);
console.log(
  `\n${temy.length} тренажерів, ${zavdan} завдань на екрані. ` +
    (vad || pomylkyJs.size ? `Вад: ${vad} у ${temZVadamy} тренажерах, помилок сторінки: ${pomylkyJs.size}.` : 'Усі умови видно.'),
);
await brauzer.close();
server.close();
process.exit(vad || pomylkyJs.size ? 1 : 0);
