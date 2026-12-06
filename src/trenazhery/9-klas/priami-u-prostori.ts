// Взаємне розміщення прямих у просторі (Істер, геометрія 9, § 26): прямі через вершини прямокутного паралелепіпеда
// ABCDA₁B₁C₁D₁ перетинаються, паралельні чи мимобіжні (розміщення рахуємо за координатами вершин); скільки ребер
// паралельні, перетинають чи мимобіжні з даною прямою; перпендикулярні прямі; три попарно перпендикулярні прямі AB, AC, AD.
import { type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import {
  GRANI, REBRA, VERSHYNY, paralelepiped, perpendykuliarniVershyny, rozmishchenniaVershyn, tpriama, tryPerpendykuliarni,
  type RozmishchenniaPriamykh,
} from '../prostir.ts';

type Pr = [string, string];
const ROZM: RozmishchenniaPriamykh[] = ['перетинаються', 'паралельні', 'мимобіжні'];
const PIDKAZKA = 'Прямі, що лежать в одній площині, або перетинаються, або паралельні. Мимобіжні — ті, що не лежать в жодній спільній площині: не перетинаються і не паралельні.';
const POIASNENNIA: Record<string, string> = {
  перетинаються: 'мають спільну точку',
  паралельні: 'лежать в одній площині й не мають спільних точок',
  мимобіжні: 'не мають спільних точок і не лежать в одній площині',
};

/** Усі прямі через дві вершини паралелепіпеда: ребра, діагоналі граней, діагоналі паралелепіпеда. */
const PRIAMI: Pr[] = VERSHYNY.flatMap((a, i) => VERSHYNY.slice(i + 1).map((b): Pr => [a, b]));
const REBRA_PR: Pr[] = REBRA.map(([a, b]) => [a, b]);
const spilna = (p: Pr, q: Pr) => p.find((v) => q.includes(v));

/** Пара прямих зі заданого списку з потрібним розміщенням. */
function para(r: Vypadok, spysok: Pr[], rozm: RozmishchenniaPriamykh): [Pr, Pr] {
  for (;;) {
    const [p, q] = [r.vybir(spysok), r.vybir(spysok)];
    if (rozmishchenniaVershyn(p, q) === rozm) return r.shans() ? [p, q] : [q, p];
  }
}

function rozmishchennia(r: Vypadok, spysok: Pr[]): TrenZavdannia {
  const rozm = r.vybir(ROZM);
  const [p, q] = para(r, spysok, rozm);
  const s = rozm === 'перетинаються' ? spilna(p, q) : undefined;
  return {
    pytannia: `Яке взаємне розміщення прямих $${tpriama(p)}$ і $${tpriama(q)}$ (прямокутний паралелепіпед $ABCDA_1B_1C_1D_1$)?`,
    malunok: paralelepiped({ vydileni: [{ vid: p, k: 4 }, { vid: q, k: 1 }] }),
    vidpovid: rozm,
    varianty: ROZM,
    pidkazka: PIDKAZKA,
    rozviazok: `Прямі $${tpriama(p)}$ і $${tpriama(q)}$ ${POIASNENNIA[rozm]}${s ? ` — точку $${s.replace('1', '_1')}$` : ''} — вони ${rozm}.`,
  };
}

function skilkyReber(r: Vypadok, spysok: Pr[]): TrenZavdannia {
  const p = r.vybir(spysok);
  const rozm = r.vybir(ROZM);
  const vidp = REBRA_PR.filter((q) => rozmishchenniaVershyn(p, q) === rozm);
  const ridne = vidp.length === 1 ? 'ребро' : vidp.length >= 2 && vidp.length <= 4 ? 'ребра' : 'ребер';
  return {
    pytannia: `Скільки ребер прямокутного паралелепіпеда $ABCDA_1B_1C_1D_1$ ${rozm === 'перетинаються' ? 'перетинають пряму' : rozm === 'паралельні' ? 'паралельні прямій' : 'мимобіжні з прямою'} $${tpriama(p)}$?`,
    malunok: paralelepiped({ vydileni: [{ vid: p, k: 4 }] }),
    vidpovid: vidp.length,
    pidkazka: 'Переглянь усі $12$ ребер по черзі: $4$ ребра нижньої основи, $4$ — верхньої, $4$ бічні.',
    rozviazok: vidp.length ? `${vidp.map((q) => `$${tpriama(q)}$`).join(', ')} — ${vidp.length} ${ridne}.` : 'Таких ребер немає.',
  };
}

const ye = (p: Pr) => REBRA_PR.some((e) => e[0] === p[0] && e[1] === p[1]);
/** Грань, у якій лежать обидві прямі, якщо така є. */
const hranZ = (p: Pr, q: Pr) => GRANI.find((g) => [...p, ...q].every((v) => g.includes(v as never)));

function perpendykuliarni(r: Vypadok): TrenZavdannia {
  // Прямі, що перетинаються у вершині: ребро з ребром або ребро з діагоналлю грані (без діагоналей паралелепіпеда).
  const tak = r.shans();
  for (;;) {
    const [p, q] = para(r, PRIAMI.filter((x) => GRANI.some((g) => x.every((v) => g.includes(v as never)))), 'перетинаються');
    if (!ye(p) && !ye(q)) continue;
    if (perpendykuliarniVershyny(p, q) !== tak) continue;
    const [e, d] = ye(p) ? [p, q] : [q, p];
    const hran = hranZ(p, q);
    const rozviazok = ye(d)
      ? `Так: $${tpriama(p)}$ і $${tpriama(q)}$ — ребра з однієї вершини, а всі кути граней прямокутного паралелепіпеда прямі, хоча на малюнку кут виглядає не прямим.`
      : hran
        ? `Ні: $${tpriama(d)}$ — діагональ грані, а $${tpriama(e)}$ — її сторона. Діагональ ділить прямий кут прямокутника, який не є квадратом, на два гострі.`
        : `Так: ребро $${tpriama(e)}$ перпендикулярне до двох ребер грані, у якій лежить $${tpriama(d)}$, тож і до кожної прямої цієї грані, що проходить через спільну вершину.`;
    return {
      pytannia: `$ABCDA_1B_1C_1D_1$ — прямокутний паралелепіпед, у якого всі ребра різної довжини. Чи перпендикулярні прямі $${tpriama(p)}$ і $${tpriama(q)}$?`,
      malunok: paralelepiped({ vydileni: [{ vid: p, k: 4 }, { vid: q, k: 1 }] }),
      vidpovid: tak ? 'так' : 'ні',
      varianty: ['так', 'ні'],
      pidkazka: 'На малюнку прямі кути паралелепіпеда виглядають не прямими — суди не з малюнка. Два ребра з однієї вершини завжди перпендикулярні, а діагональ грані з її стороною — ні.',
      rozviazok,
    };
  }
}

// ——— Рівень 3: три попарно перпендикулярні прямі ———

/** Пифагорові трійки [катет, катет, гіпотенуза] з катетами до 40. */
const TRIIKY: [number, number, number][] = [];
for (let a = 3; a <= 40; a++) for (let b = a + 1; b <= 40; b++) {
  const c = Math.round(Math.hypot(a, b));
  if (c * c === a * a + b * b) TRIIKY.push([a, b, c]);
}
/** Для катета x — пари [інший катет, гіпотенуза]. */
const zKatetom = (x: number) => TRIIKY.flatMap(([a, b, c]) => (a === x ? [[b, c]] : b === x ? [[a, c]] : []));
const KATETY = [...new Set(TRIIKY.flatMap(([a, b]) => [a, b]))].filter((x) => zKatetom(x).length >= 2);

function tryPriami(r: Vypadok): TrenZavdannia {
  // AC — спільний катет двох прямокутних трикутників ABC і ACD (прямі кути при A).
  const ac = r.vybir(KATETY);
  const [[ab, bc], [ad, cd]] = r.peremishaty(zKatetom(ac)).slice(0, 2);
  const vyd = r.vybir(['CD', 'BC']);
  if (vyd === 'CD') {
    return {
      pytannia: `Прямі $AB$, $AC$ і $AD$ попарно перпендикулярні. Знайди довжину відрізка $CD$, якщо $AB = ${ab}$ см, $BC = ${bc}$ см, $AD = ${ad}$ см.`,
      malunok: tryPerpendykuliarni({ AB: `${ab} см`, BC: `${bc} см`, AD: `${ad} см`, CD: '?' }),
      vidpovid: cd,
      odynytsi: 'см',
      pidkazka: 'Усі три трикутники $ABC$, $ABD$, $ACD$ прямокутні з прямим кутом при $A$. Спочатку знайди $AC$ з трикутника $ABC$.',
      rozviazok: `У $\\triangle ABC$: $AC = \\sqrt{${bc}^2 - ${ab}^2} = ${ac}$ см. У $\\triangle ACD$: $CD = \\sqrt{${ac}^2 + ${ad}^2} = ${cd}$ см.`,
    };
  }
  return {
    pytannia: `Прямі $AB$, $AC$ і $AD$ попарно перпендикулярні. Знайди довжину відрізка $BC$, якщо $AD = ${ad}$ см, $DC = ${cd}$ см, $AB = ${ab}$ см.`,
    malunok: tryPerpendykuliarni({ AD: `${ad} см`, CD: `${cd} см`, AB: `${ab} см`, BC: '?' }),
    vidpovid: bc,
    odynytsi: 'см',
    pidkazka: 'Трикутники $ACD$ і $ABC$ прямокутні з прямим кутом при $A$. Спочатку знайди $AC$ з трикутника $ACD$.',
    rozviazok: `У $\\triangle ACD$: $AC = \\sqrt{${cd}^2 - ${ad}^2} = ${ac}$ см. У $\\triangle ABC$: $BC = \\sqrt{${ab}^2 + ${ac}^2} = ${bc}$ см.`,
  };
}

export default {
  rivni: ['ребра паралелепіпеда', 'діагоналі й прямі кути', 'попарно перпендикулярні прямі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([(q: Vypadok) => rozmishchennia(q, REBRA_PR), (q: Vypadok) => rozmishchennia(q, REBRA_PR), (q: Vypadok) => skilkyReber(q, REBRA_PR)])(r);
    if (riven === 2) return r.vybir([(q: Vypadok) => rozmishchennia(q, PRIAMI), (q: Vypadok) => rozmishchennia(q, PRIAMI), perpendykuliarni])(r);
    return r.vybir([tryPriami, tryPriami, (q: Vypadok) => skilkyReber(q, PRIAMI.filter((p) => !REBRA_PR.some((e) => e[0] === p[0] && e[1] === p[1])))])(r);
  },
} satisfies Henerator;
