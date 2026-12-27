// «Задача дня» і «Загадки» у справжньому браузері: `npm run build`, тоді `npm run test:zadacha-ekran` (близько 20 секунд).
//
// Граємо у зібраному сайті, як дитина на телефоні: усі сім головоломок на двох рівнях, дотиками до справжніх кнопок. Спершу
// помиляємось і просимо підказку, потім дивимось розв'язок, починаємо спочатку й розв'язуємо самі. Далі — кожна загадка: хибна
// відповідь не зараховується, правильна зараховується й запам'ятовується. Сторінка ніде не ширша за екран.
import type { Page } from 'playwright-core';
import { cherezDniv } from '../src/zadacha-dnia/dni.ts';
import { shliakh } from '../src/zadacha-dnia/perelyvannia.ts';
import { rozviazatySvitliachkiv } from '../src/zadacha-dnia/svitliachky.ts';
import type { Riven } from '../src/zadacha-dnia/vydy.ts';
import { zadachaDnia, type Zadacha } from '../src/zadacha-dnia/zadacha.ts';
import { ZAHADKY, VYDY_ZAHADOK } from '../src/zahadky.ts';
import { adresa, server, zapustytyBrauzer } from './zibranyi-sait.ts';

const PONEDILOK = '2026-12-21';
const maie = (umova: unknown, shcho: string) => {
  if (!umova) throw new Error(shcho);
};
const vady: string[] = [];
const brauzer = await zapustytyBrauzer();

async function vidkryty(shliakhStorinky: string, shyryna: number, den?: string) {
  const kontekst = await brauzer.newContext({ viewport: { width: shyryna, height: 800 }, reducedMotion: 'reduce', hasTouch: true });
  const storinka = await kontekst.newPage();
  storinka.on('pageerror', (e) => void vady.push(`✗ помилка на сторінці ${shliakhStorinky}: ${e.message}`));
  if (den) await storinka.clock.setFixedTime(new Date(`${den}T00:30:00`)); // одразу після півночі: день — за місцевим часом
  await storinka.goto(`${adresa}${shliakhStorinky}`, { waitUntil: 'load' });
  return storinka;
}
const vuzka = async (s: Page, de: string) => {
  const [e, w] = await s.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  maie(e <= w, `${de}: сторінка ширша за екран (${e} > ${w})`);
};

/** Розв'язує задачу дотиками. `bez` — скільки останніх ходів не робити. */
async function hraty(s: Page, { vyd, dani }: Zadacha, bez = 0) {
  const kl = (sel: string, i: number) => s.locator(sel).nth(i);
  const khody: (() => Promise<void>)[] = [];
  if (vyd === 'sudoku')
    dani.dano.forEach((c, i) => {
      if (!c) khody.push(async () => (await kl('.zd-sud-kl', i).tap(), await kl('.zd-klavisha', dani.rozviazok[i] - 1).tap()));
    });
  if (vyd === 'perelyvannia')
    for (const k of shliakh(dani, dani.pochatok)!)
      khody.push(async () => {
        if (k.typ === 'perelyty') await kl('.zd-hlechyk', k.i).tap().then(() => kl('.zd-hlechyk', k.j).tap());
        else await kl('.zd-hlechyk-blok', k.i).getByRole('button', { name: k.typ === 'nalyty' ? 'Налити' : 'Вилити' }).tap();
      });
  if (vyd === 'znaky') dani.rozviazky[0].forEach((z) => khody.push(() => kl('.zd-klavisha', dani.znaky.indexOf(z)).tap()));
  if (vyd === 'shyfr') dani.vidpovid.forEach((c) => khody.push(() => kl('.zd-klavisha', dani.tsyfry.indexOf(c)).tap()));
  if (vyd === 'svitliachky') rozviazatySvitliachkiv(dani.n, dani.pochatok)!.forEach((i) => khody.push(() => kl('.zd-svit', i).tap()));
  if (vyd === 'roboty') dani.vidpovid.forEach((v, i) => khody.push(() => kl('.zd-robot-vybir', i).locator('button').nth(v ? 0 : 1).tap()));
  if (vyd === 'sirnyky')
    for (const { n, m } of [dani.zvidky, dani.kudy])
      // Дотик у середину сірника, а не «клік по елементу»: перевіряємо, що палець влучає в потрібне місце.
      khody.push(async () => {
        const r = (await s.locator(`[data-mistse="${n}${m}"] line`).boundingBox())!;
        await s.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
      });
  for (const khid of khody.slice(0, khody.length - bez)) await khid();
}

async function proityZadachu(den: string, riven: Riven, shyryna: number) {
  const z = zadachaDnia(den, riven);
  const de = `${z.vyd}, рівень ${riven}, ${shyryna} px`;
  const s = await vidkryty('/zadacha-dnia/', shyryna, den);
  try {
    const vydno = (sel: string) => s.locator(sel).filter({ visible: true }).count();
    const vidhuk = () => s.locator('.zd-vidhuk').textContent();
    if (riven === 2) await s.locator('[data-riven="2"]').tap();
    await vuzka(s, 'на початку');
    maie(await s.locator('[data-diia="rozviazok"]').isDisabled(), 'розв\'язок відкритий ще до спроби');
    for (let k = 0; k < 3; k++) {
      await s.locator('[data-diia="pidkazka"]').tap();
      maie((await vidhuk())!.length > 10, `${k + 1}-ша підказка порожня`);
    }
    await vuzka(s, 'з підказкою');
    // Хибний хід: перемоги немає, а розв'язок тепер можна відкрити.
    if (z.vyd === 'sirnyky') {
      const { zvidky } = z.dani;
      await s.locator(`[data-mistse="${zvidky.n}${zvidky.m}"]`).press('Enter');
      const inshe = await s.locator('.zd-porozhnie').evaluateAll((e, kudy) => e.map((x) => x.getAttribute('data-mistse')!).find((x) => x !== kudy)!, `${z.dani.kudy.n}${z.dani.kudy.m}`);
      await s.locator(`[data-mistse="${inshe}"]`).press('Enter');
      maie(/Спробуй інший сірник/.test((await vidhuk())!), `після хибного ходу: «${await vidhuk()}»`);
    } else if (z.vyd === 'roboty') {
      for (const [i, v] of z.dani.vidpovid.entries()) await s.locator('.zd-robot-vybir').nth(i).locator('button').nth(v ? 1 : 0).tap();
      maie(/Не сходиться/.test((await vidhuk())!), `після хибних відповідей: «${await vidhuk()}»`);
    } else await hraty(s, z, 1);
    maie(!(await vydno('.vyhrano')), 'перемогу зараховано зарано');
    await s.locator('[data-diia="rozviazok"]').tap();
    maie((await vydno('.zd-kinets')) && !(await vydno('.vyhrano')), 'після «Показати розв\'язок» немає пояснення або зараховано перемогу');
    maie((await s.evaluate(() => localStorage.getItem('math-zadacha-dnia'))) === null, 'за підглянутий розв\'язок дали зірочку');
    await vuzka(s, 'з розв\'язком');
    // Спочатку і до кінця.
    await s.locator('[data-diia="spochatku"]').tap();
    maie(!(await vydno('.zd-kinets')), '«Спочатку» не ховає розв\'язку');
    await hraty(s, z);
    maie(await vydno('.vyhrano'), `розв'язано, а перемоги немає: «${await vidhuk()}»`);
    maie((await vydno('.zd-kinets')) && (await s.locator('.zd-kinets').innerText()).length > 80, 'немає пояснення');
    maie((await s.evaluate(() => localStorage.getItem('math-zadacha-dnia'))) === JSON.stringify({ [den]: [riven] }), 'зірочка не збереглася');
    maie((await s.locator('.zd-tyzhden .obrana .zd-ds .ik-zirka').count()) === 1, 'у смужці днів немає зірочки');
    await vuzka(s, 'після перемоги');
    // Учорашня задача відкривається й має іншу назву.
    const nazva = await s.locator('.zd-nazva').textContent();
    await s.locator('.zd-tyzhden button').nth(5).tap();
    maie((await s.locator('.zd-nazva').textContent()) !== nazva, 'учорашня задача не відкрилася');
  } catch (e) {
    vady.push(`✗ ${de}: ${(e as Error).message.split('\n')[0]}`);
  }
  await s.context().close();
}

async function proityZahadky(vyd: string) {
  const zahadky = ZAHADKY.filter((z) => z.vyd === vyd);
  const s = await vidkryty(`/zahadky/#${vyd}`, 360);
  let z = zahadky[0];
  try {
    for (z of zahadky) {
      // Нерозривні пробіли й з'єднувачі («км/год») на екрані є, а в списку загадок їх немає.
      const bez = (t: string) => t.replace(/[\s\u2060\u200b]+/g, '');
      maie(bez((await s.locator('.zg-umova').textContent())!) === bez(z.umova), 'на екрані інша загадка');
      maie(await s.locator('.zg-tykho').isDisabled(), 'відповідь відкрита ще до спроби');
      const pravylna = [z.vidpovid].flat()[0];
      const vidpovisty = async (v: string) => {
        if (z.varianty) return s.locator('.zg-varianty button').filter({ hasText: new RegExp(`^${v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s')}$`) }).tap();
        await s.locator('.zg-forma input').fill(v);
        await s.locator('.zg-forma button').tap();
      };
      await vidpovisty(z.varianty ? z.varianty.find((v) => v !== pravylna)! : String(Number(pravylna) + 1));
      maie((await s.locator('.rozhadano').count()) === 0, 'зараховано хибну відповідь');
      maie(await s.locator('.zg-poiasnennia').isHidden(), 'пояснення видно до правильної відповіді');
      await vidpovisty(pravylna);
      maie((await s.locator('.rozhadano').count()) === 1, 'правильну відповідь не зараховано');
      maie(await s.locator('.zg-poiasnennia').isVisible(), 'немає пояснення');
      await vuzka(s, 'з поясненням');
      await s.locator('[data-diia="dali"]').tap();
    }
    const n = await s.evaluate(() => JSON.parse(localStorage.getItem('math-zahadky') || '[]').length);
    maie(n === zahadky.length && (await s.locator('.zgs-nomer').textContent())!.endsWith(`розгадано ${n}`), `запам'ятано ${n} з ${zahadky.length}`);
  } catch (e) {
    vady.push(`✗ загадка ${z.id}: ${(e as Error).message.split('\n')[0]}`);
  }
  await s.context().close();
}

async function proityHolovnu() {
  const s = await vidkryty('/', 390, '2026-12-23');
  try {
    maie((await s.locator('#zadacha-dnia-kartka').innerText()).includes('Число дня'), 'у середу на головній має бути «Число дня»');
    const umova = await s.locator('.zg-umova').textContent();
    maie(umova, 'на головній немає загадки дня');
    await s.locator('.zahadka-insha').tap();
    maie((await s.locator('.zg-umova').textContent()) !== umova, '«Інша загадка» не міняє загадки');
    await vuzka(s, 'головна');
    await s.locator('#zadacha-dnia-kartka').tap();
    await s.locator('.zd-nazva').filter({ hasText: 'Число дня' }).waitFor({ timeout: 10_000 });
  } catch (e) {
    vady.push(`✗ головна: ${(e as Error).message.split('\n')[0]}`);
  }
  await s.context().close();
}

const spravy = [
  proityHolovnu,
  ...VYDY_ZAHADOK.map((v) => () => proityZahadky(v.id)),
  ...[1, 2].flatMap((riven) => [320, 390].flatMap((shyryna, tyzhden) => Array.from({ length: 7 }, (_, i) => () => proityZadachu(cherezDniv(PONEDILOK, i + 7 * tyzhden), riven as Riven, shyryna)))),
];
const usoho = spravy.length;
await Promise.all(Array.from({ length: 4 }, async () => { for (let f = spravy.shift(); f; f = spravy.shift()) await f(); }));

for (const v of vady) console.log(v);
console.log(vady.length ? `\nВад: ${vady.length}.` : `✓ «Задача дня», загадки (${ZAHADKY.length}) і головна працюють: ${usoho} проходжень у браузері.`);
await brauzer.close();
server.close();
process.exit(vady.length ? 1 : 0);
