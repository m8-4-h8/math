import { pereklasty, prochytaty, usiMistsia, virna, type Mistse, type Znachok } from '../sirnyky.ts';
import { blymnuty, el, svg, type Ekran } from './dopomoha.ts';

/** Де лежить сірник у клітинці знака: x1, y1, x2, y2. Голівка — у другій точці. */
const LINII: Record<string, [number, number, number, number]> = {
  a: [9, 5, 35, 5], b: [39, 35, 39, 9], c: [39, 69, 39, 43], d: [35, 73, 9, 73], e: [5, 43, 5, 69], f: [5, 9, 5, 35], g: [9, 39, 35, 39],
  h: [2, 39, 32, 39], v: [17, 54, 17, 24],
};
const NAZVY: Record<string, string> = {
  a: 'угорі', b: 'праворуч угорі', c: 'праворуч унизу', d: 'унизу', e: 'ліворуч унизу', f: 'ліворуч угорі', g: 'посередині', h: 'лежачий', v: 'стоячий',
};
const SHYRYNA = { tsyfra: 44, znak: 34, rivno: 34 };

export const ekranSirnyky: Ekran<'sirnyky'> = (pole, z, s) => {
  let stan = z.pochatok;
  /** Перекладений сірник: де лежить тепер. Наступна спроба завжди починається з початкової рівності. */
  let perekladenyi: { zvidky: Mistse; kudy: Mistse } | null = null;
  let uRutsi: Mistse | null = null;

  // Довга рівність на телефоні стоїть у два рядки, щоб у сірник можна було влучити пальцем: «40 − 17» і «= 51».
  const dvaRiadky = z.pochatok.length > 5 && matchMedia('(max-width: 36rem)').matches;
  let x = 6;
  let y = 0;
  let shyryna = 0;
  const zsuv = z.pochatok.map((g, i) => {
    const pered = z.pochatok[i - 1];
    if (dvaRiadky && g.typ === 'rivno') [x, y] = [44, 100];
    else if (pered) x += pered.typ === 'tsyfra' && g.typ === 'tsyfra' ? 10 : 16;
    const t = { x, y };
    x += SHYRYNA[g.typ];
    shyryna = Math.max(shyryna, x);
    return t;
  });
  const maliunok = svg('svg', { viewBox: `0 0 ${shyryna + 6} ${y + 78}`, class: 'zd-sirnyky', style: `max-width: ${Math.min(shyryna * 1.9, 640)}px`, role: 'group', 'aria-label': 'Рівність із сірників' });
  const zaraz = el('p', { class: 'zd-lichylnyk' });
  pole.append(maliunok, zaraz);

  const tochky = (n: number, m: string) => LINII[m].map((v, k) => v + (k % 2 ? zsuv[n].y : zsuv[n].x));
  const sirnyk = (n: number, x1: number, y1: number, x2: number, y2: number, klas = '') =>
    svg('g', { class: `zd-sirnyk ${klas}`, 'data-n': n }, svg('line', { x1, y1, x2, y2 }), svg('circle', { cx: x2, cy: y2, r: 3.6 }));

  function maliuvaty() {
    const aktyvne = document.activeElement?.getAttribute('data-mistse');
    maliunok.replaceChildren();
    stan.forEach((g, n) => {
      if (g.typ === 'rivno') {
        for (const dy of [31, 47]) maliunok.append(sirnyk(n, zsuv[n].x + 2, zsuv[n].y + dy, zsuv[n].x + 32, zsuv[n].y + dy));
        return;
      }
      for (const m of usiMistsia(g)) {
        const [x1, y1, x2, y2] = tochky(n, m);
        const ye = g.ye.includes(m);
        const pidniatyi = uRutsi?.n === n && uRutsi.m === m;
        if (!ye && !uRutsi) continue;
        const e = ye ? sirnyk(n, x1, y1, x2, y2, pidniatyi ? 'pidniatyi' : '') : svg('g', { class: 'zd-porozhnie' }, svg('line', { x1, y1, x2, y2 }));
        if (perekladenyi?.kudy.n === n && perekladenyi.kudy.m === m) e.classList.add('novyi');
        e.setAttribute('data-mistse', `${n}${m}`);
        if (!uRutsi || !ye || pidniatyi) {
          e.setAttribute('tabindex', '0');
          e.setAttribute('role', 'button');
          e.setAttribute('aria-label', `${ye ? 'Сірник' : 'Порожнє місце'}, знак ${n + 1}, ${NAZVY[m]}`);
        }
        maliunok.append(e);
      }
    });
    if (aktyvne) (maliunok.querySelector(`[data-mistse="${aktyvne}"]`) as SVGElement | null)?.focus();
    zaraz.textContent = zapysZaraz(stan);
  }

  function dotyk({ n, m }: Mistse) {
    if (!uRutsi) {
      // Нова спроба: перекладений сірник повертається, у руку береться той, якого торкнулися.
      const toiSamyi = perekladenyi?.kudy.n === n && perekladenyi.kudy.m === m;
      const beremo = toiSamyi ? perekladenyi!.zvidky : { n, m };
      stan = z.pochatok;
      perekladenyi = null;
      if (!stan[beremo.n].ye.includes(beremo.m)) return maliuvaty();
      uRutsi = beremo;
      s.skazaty('Тепер торкнись порожнього місця, куди його покласти.');
      return maliuvaty();
    }
    const zvidky = uRutsi;
    uRutsi = null;
    if (zvidky.n === n && zvidky.m === m) {
      s.skazaty('');
      return maliuvaty();
    }
    stan = pereklasty(z.pochatok, zvidky, { n, m });
    perekladenyi = { zvidky, kudy: { n, m } };
    s.khid();
    maliuvaty();
    if (virna(stan)) return s.vyhrash();
    const r = prochytaty(stan);
    s.skazaty(r ? `Вийшло ${r}, а це неправда. Спробуй інший сірник: цей повернеться на місце.` : 'Такої цифри немає. Спробуй інший сірник: цей повернеться на місце.', 'pohano');
  }

  // Сірник тонкий, а палець товстий: беремо найближче місце до дотику.
  maliunok.addEventListener('click', (e) => {
    const m = maliunok.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    let naiblyzhche: Mistse | null = null;
    let vidstan = 16;
    stan.forEach((g, n) => {
      for (const mi of usiMistsia(g)) {
        const mozhna = uRutsi ? !g.ye.includes(mi) || (uRutsi.n === n && uRutsi.m === mi) : g.ye.includes(mi);
        const d = mozhna ? doVidrizka(p.x, p.y, tochky(n, mi)) : Infinity;
        if (d < vidstan) [vidstan, naiblyzhche] = [d, { n, m: mi }];
      }
    });
    if (naiblyzhche) dotyk(naiblyzhche);
    else if (stan.some((g, n) => g.typ === 'rivno' && Math.abs(p.x - zsuv[n].x - 17) < 20 && Math.abs(p.y - zsuv[n].y - 39) < 20)) s.skazaty('Знак «=» не чіпаємо.');
  });
  maliunok.addEventListener('keydown', (e) => {
    const m = (e.target as Element).getAttribute('data-mistse');
    if (!m || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    dotyk({ n: Number(m.slice(0, -1)), m: m.slice(-1) });
  });
  maliuvaty();

  let pidkazok = 0;
  const znak = (stany: Znachok[], n: number) => (stany[n].typ === 'znak' ? (stany[n].ye.length === 2 ? '+' : '−') : prochytaty([stany[n]])!);
  const { zvidky, kudy } = z;

  return {
    pravyla: 'Ця рівність хибна. Переклади один сірник так, щоб вона стала правильною. Знак «=» не чіпай, сірників не прибирай.',
    spochatku() {
      stan = z.pochatok;
      perekladenyi = uRutsi = null;
      maliuvaty();
    },
    pidkazka() {
      stan = z.pochatok;
      perekladenyi = uRutsi = null;
      maliuvaty();
      if (pidkazok++ === 0)
        return s.skazaty(
          `${stan[zvidky.n].typ === 'znak' ? 'Візьми сірник зі знака дії.' : `Візьми сірник із цифри ${znak(stan, zvidky.n)}.`}`,
          'pidkazka',
        );
      blymnuty(maliunok.querySelector(`[data-mistse="${zvidky.n}${zvidky.m}"]`)!);
      s.skazaty(
        `Візьми виділений сірник. ${kudy.n === zvidky.n ? 'Він лишиться в тій самій цифрі, лише на іншому місці.' : `Він потрібен там, де зараз ${znak(stan, kudy.n)}.`}`,
        'pidkazka',
      );
    },
    rozviazok() {
      stan = z.kinets;
      uRutsi = null;
      perekladenyi = { zvidky, kudy };
      maliuvaty();
    },
    poiasnennia() {
      const lapky = (c: string) => (/\d/.test(c) ? c : `«${c}»`);
      const zminy = [...new Set([zvidky.n, kudy.n])].map((n) => `${lapky(znak(z.pochatok, n))} на ${lapky(znak(z.kinets, n))}`);
      return [`Було: ${prochytaty(z.pochatok)}.`, `Стало: ${prochytaty(z.kinets)}. Один сірник перетворив ${zminy.join(', а ')}.`];
    },
  };
};

const zapysZaraz = (z: Znachok[]) => prochytaty(z) ?? 'Не схоже на цифру';

function doVidrizka(px: number, py: number, [x1, y1, x2, y2]: number[]) {
  const t = Math.max(0, Math.min(1, ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2)));
  return Math.hypot(px - x1 - t * (x2 - x1), py - y1 - t * (y2 - y1));
}
