// Теорема про три перпендикуляри (Істер, геометрія 10, § 7): перпендикуляр, похила, проєкція; котрий відрізок є відстанню до прямої,
// котрий кут прямий, обернена теорема, точка, рівновіддалена від вершин або сторін; відстані від точки до сторін трикутника,
// прямокутника й ромба, лампа над дорогою. Довжини цілі: прямокутні трикутники беремо зі спільного списку.
import type { Henerator, TrenZavdannia, Vypadok } from '../dopomoha.ts';
import {
  kvadratITochka,
  pokhyliDoPloshchyny,
  priamokutnyiTrykutnykIPerpendykuliar,
  priamokutnykIPerpendykuliar,
  rivnobedrenyiIPerpendykuliar,
  tochkaNadOpysanym,
  tochkaNadVpysanym,
  triika,
  TRIIKY,
  tryPerpendykuliary,
  zKatetom,
  zPifahora,
} from '../perpendykuliarnist.ts';

const cm = (v: string, x: number) => `$${v} = ${x}$ см`;
const TTP = 'За теоремою про три перпендикуляри';

// ——— Рівень 1: похила, проєкція, перпендикуляр ———

function odnaPokhyla(r: Vypadok): TrenZavdannia {
  const [h, p, l] = triika(r);
  const dano = { AH: h, HB: p, AB: l };
  const shcho = r.vybir(['AH', 'HB', 'AB'] as const);
  const vidomi = (Object.keys(dano) as (keyof typeof dano)[]).filter((x) => x !== shcho);
  const pytaiemo = { AH: 'відстань від точки $A$ до площини', HB: 'проєкцію похилої $AB$', AB: 'довжину похилої $AB$' }[shcho];
  return {
    pytannia: `З точки $A$ до площини проведено перпендикуляр $AH$ і похилу $AB$. ${vidomi.map((x) => cm(x, dano[x])).join(', ')}. Знайди ${pytaiemo}.`,
    malunok: pokhyliDoPloshchyny({ pidpysy: Object.fromEntries([...vidomi.map((x) => [x, `${dano[x]} см`]), [shcho, '?']]) }),
    vidpovid: dano[shcho],
    odynytsi: 'см',
    pidkazka: 'Перпендикуляр і проєкція — катети прямокутного трикутника, а похила — гіпотенуза.',
    rozviazok: `Кут $AHB$ прямий. $${shcho} = ${shcho === 'AB' ? zPifahora(h, p, '+', l) : shcho === 'AH' ? zPifahora(l, p, '-', h) : zPifahora(l, h, '-', p)}.`,
  };
}

/** Спільний перпендикуляр h і дві похилі: [проєкція, похила] коротшої та довшої. */
const PARY = [6, 8, 9, 12, 15, 16, 20, 21, 24, 30, 40].flatMap((h) => {
  const v = zKatetom(h, 50);
  return v.flatMap((a, i) => v.slice(i + 1).map((b) => ({ h, a, b })));
});

function dviPokhyli(r: Vypadok): TrenZavdannia {
  const { h, a: [hb, ab], b: [hc, ac] } = r.vybir(PARY);
  const vyd = r.chyslo(1, 3);
  const spilne = 'Перпендикуляр $AH$ у похилих спільний.';
  const pidpysy = { AB: `${ab} см`, HB: `${hb} см`, HC: `${hc} см`, AC: `${ac} см` };
  const pidkazka = 'Перпендикуляр $AH$ у похилих спільний. Спершу знайди його.';
  const pochatok = 'З точки $A$ до площини проведено похилі $AB$ і $AC$ та перпендикуляр $AH$.';
  if (vyd === 1)
    return {
      pytannia: `${pochatok} ${cm('AB', ab)}, ${cm('HB', hb)}, ${cm('HC', hc)}. Знайди $AC$.`,
      malunok: pokhyliDoPloshchyny({ dvi: true, pidpysy: { ...pidpysy, AC: '?' } }),
      vidpovid: ac,
      odynytsi: 'см',
      pidkazka,
      rozviazok: `${spilne} $AH = ${zPifahora(ab, hb, '-', h)}. $AC = ${zPifahora(h, hc, '+', ac)}.`,
    };
  if (vyd === 2)
    return {
      pytannia: `${pochatok} ${cm('AB', ab)}, ${cm('AC', ac)}, ${cm('HB', hb)}. Знайди проєкцію $HC$.`,
      malunok: pokhyliDoPloshchyny({ dvi: true, pidpysy: { ...pidpysy, HC: '?' } }),
      vidpovid: hc,
      odynytsi: 'см',
      pidkazka,
      rozviazok: `${spilne} $AH = ${zPifahora(ab, hb, '-', h)}. $HC = ${zPifahora(ac, h, '-', hc)}.`,
    };
  return {
    pytannia: `${pochatok} ${cm('AC', ac)}, ${cm('HC', hc)}, ${cm('AB', ab)}. Знайди проєкцію $HB$.`,
    malunok: pokhyliDoPloshchyny({ dvi: true, pidpysy: { ...pidpysy, HB: '?' } }),
    vidpovid: hb,
    odynytsi: 'см',
    pidkazka,
    rozviazok: `${spilne} $AH = ${zPifahora(ac, hc, '-', h)}. $HB = ${zPifahora(ab, h, '-', hb)}.`,
  };
}

function porivniannia(r: Vypadok): TrenZavdannia {
  const a = r.chyslo(6, 24);
  const b = r.shans(0.25) ? a : r.krim(6, 24, [a]);
  const zaProiektsiiamy = r.shans();
  const [d1, d2, p1, p2] = zaProiektsiiamy ? ['HB', 'HC', 'AB', 'AC'] : ['AB', 'AC', 'HB', 'HC'];
  return {
    pytannia: `З точки $A$ до площини проведено перпендикуляр $AH$ і похилі $AB$ та $AC$. ${cm(d1, a)}, ${cm(d2, b)}. Котра ${zaProiektsiiamy ? 'похила' : 'проєкція'} довша?`,
    vidpovid: a === b ? 'однакові' : a > b ? `$${p1}$` : `$${p2}$`,
    varianty: [`$${p1}$`, `$${p2}$`, 'однакові'],
    pidkazka: 'Похилі проведено з однієї точки, тож перпендикуляр у них спільний. Що тоді вирішує довжину?',
    rozviazok:
      a === b
        ? `Похилі проведено з однієї точки. ${zaProiektsiiamy ? 'Їхні проєкції рівні, тож рівні й самі похилі' : 'Вони рівні, тож рівні й їхні проєкції'}.`
        : `Похилі проведено з однієї точки: що довша ${zaProiektsiiamy ? 'проєкція, то довша похила' : 'похила, то довша проєкція'}. $${Math.max(a, b)} > ${Math.min(a, b)}$, тож довша $${a > b ? p1 : p2}$.`,
  };
}

function mozhlyvaDovzhyna(r: Vypadok): TrenZavdannia {
  const x = r.chyslo(6, 25);
  const [menshe, bilshe] = [x - r.chyslo(1, 4), x + r.chyslo(1, 4)];
  const zVidstani = r.shans();
  const v = (n: number) => `$${n}$ см`;
  return {
    pytannia: zVidstani
      ? `Відстань від точки $A$ до площини дорівнює $${x}$ см. Котрою може бути довжина похилої, проведеної з точки $A$ до цієї площини?`
      : `З точки $A$ до площини проведено похилу завдовжки $${x}$ см. Котрою може бути відстань від точки $A$ до площини?`,
    vidpovid: v(zVidstani ? bilshe : menshe),
    varianty: r.peremishaty([menshe, x, bilshe]).map(v),
    pidkazka: 'Відстань — це перпендикуляр. Що довше: гіпотенуза чи катет?',
    rozviazok: `Перпендикуляр коротший за будь-яку похилу з тієї самої точки. ${zVidstani ? `Похила довша за $${x}$ см` : `Відстань менша за $${x}$ см`}, тож підходить лише $${zVidstani ? bilshe : menshe}$ см.`,
  };
}

function kutPokhyloi(r: Vypadok): TrenZavdannia {
  const kut = r.vybir([30, 45, 60]);
  const x = r.chyslo(4, 25);
  const pochatok = `Похила $AB$ утворює зі своєю проєкцією $HB$ на площину кут $${kut}°$.`;
  const malunok = (o: Record<string, string>) => pokhyliDoPloshchyny({ pidpysy: o });
  if (kut === 45) {
    const [dano, shcho] = r.peremishaty(['AH', 'HB']);
    return {
      pytannia: `${pochatok} ${cm(dano, x)}. Знайди $${shcho}$.`,
      malunok: malunok({ [dano]: `${x} см`, [shcho]: '?' }),
      vidpovid: x,
      odynytsi: 'см',
      pidkazka: 'Яким буде другий гострий кут трикутника $AHB$? Який це трикутник?',
      rozviazok: `Другий гострий кут теж $45°$, тож трикутник $AHB$ рівнобедрений: $${shcho} = ${dano} = ${x}$ см.`,
    };
  }
  const katet = kut === 30 ? 'AH' : 'HB';
  const zPokhyloi = r.shans();
  const chomu = kut === 30 ? `Катет $AH$ лежить навпроти кута $30°$` : `Кут $BAH = 90° - 60° = 30°$, а катет $HB$ лежить навпроти нього`;
  return {
    pytannia: `${pochatok} ${zPokhyloi ? cm('AB', 2 * x) : cm(katet, x)}. Знайди $${zPokhyloi ? katet : 'AB'}$.`,
    malunok: malunok(zPokhyloi ? { AB: `${2 * x} см`, [katet]: '?' } : { AB: '?', [katet]: `${x} см` }),
    vidpovid: zPokhyloi ? x : 2 * x,
    odynytsi: 'см',
    pidkazka: 'Трикутник $AHB$ прямокутний. Згадай властивість катета, що лежить навпроти кута $30°$.',
    rozviazok: `${chomu}, тож він удвічі коротший за похилу. ${zPokhyloi ? `$${katet} = ${2 * x} : 2 = ${x}$ см` : `$AB = 2 \\cdot ${x} = ${2 * x}$ см`}.`,
  };
}

// ——— Рівень 2: котрий кут прямий ———

const PRYAMOK_TR = 'У трикутнику $ABC$ кут $C$ прямий. Пряма $MA$ перпендикулярна до площини трикутника.';
const RIVNOB_TR = 'У трикутнику $ABC$ сторони $AB$ і $AC$ рівні, $K$ — середина $BC$. Пряма $MA$ перпендикулярна до площини трикутника.';
const PRYAMOK = 'Пряма $MA$ перпендикулярна до площини прямокутника $ABCD$.';
const KVADRAT = '$O$ — центр квадрата $ABCD$, $K$ — середина $CD$. Пряма $SO$ перпендикулярна до площини квадрата.';
const mPriamokTr = () => priamokutnyiTrykutnykIPerpendykuliar({ linii: ['MB', 'MC'] });
const mRivnobTr = () => rivnobedrenyiIPerpendykuliar({ linii: ['MB', 'MK', 'MC'] });
const mPriamok = () => priamokutnykIPerpendykuliar({ linii: ['MB', 'MC', 'MD'] });
const mKvadrat = () => kvadratITochka({ linii: ['SK', 'SC', 'SD'] });
const vPloshchyni = (l: string) => `Точка $A$ лежить на прямій $${l}$, а $MA$ перпендикулярна до кожної прямої площини. Отже, відстань — це $MA$.`;

function vidstanDoPriamoi(r: Vypadok): TrenZavdannia {
  const v = r.vybir<{ umova: string; malunok: () => string; tochka?: string; priama: string; vidrizok: string; usi: string[]; chomu: string }>([
    { umova: PRYAMOK_TR, malunok: mPriamokTr, priama: 'BC', vidrizok: 'MC', usi: ['MA', 'MB', 'MC'], chomu: `$AC$ — проєкція $MC$, і $BC \\perp AC$. ${TTP} $BC \\perp MC$.` },
    { umova: PRYAMOK_TR, malunok: mPriamokTr, priama: 'AC', vidrizok: 'MA', usi: ['MA', 'MB', 'MC'], chomu: vPloshchyni('AC') },
    { umova: RIVNOB_TR, malunok: mRivnobTr, priama: 'BC', vidrizok: 'MK', usi: ['MA', 'MB', 'MC', 'MK'], chomu: `$AK$ — медіана рівнобедреного трикутника, тож і висота: $BC \\perp AK$. ${TTP} $BC \\perp MK$.` },
    { umova: RIVNOB_TR, malunok: mRivnobTr, priama: 'AB', vidrizok: 'MA', usi: ['MA', 'MB', 'MC', 'MK'], chomu: vPloshchyni('AB') },
    { umova: PRYAMOK, malunok: mPriamok, priama: 'BC', vidrizok: 'MB', usi: ['MA', 'MB', 'MC', 'MD'], chomu: `$AB$ — проєкція $MB$, і $BC \\perp AB$. ${TTP} $BC \\perp MB$.` },
    { umova: PRYAMOK, malunok: mPriamok, priama: 'CD', vidrizok: 'MD', usi: ['MA', 'MB', 'MC', 'MD'], chomu: `$AD$ — проєкція $MD$, і $CD \\perp AD$. ${TTP} $CD \\perp MD$.` },
    { umova: PRYAMOK, malunok: mPriamok, priama: 'AD', vidrizok: 'MA', usi: ['MA', 'MB', 'MC', 'MD'], chomu: vPloshchyni('AD') },
    { umova: KVADRAT, malunok: mKvadrat, tochka: 'S', priama: 'CD', vidrizok: 'SK', usi: ['SO', 'SC', 'SD', 'SK'], chomu: `$OK$ — проєкція $SK$, і $CD \\perp OK$. ${TTP} $CD \\perp SK$.` },
  ]);
  return {
    pytannia: `${v.umova} Котрий відрізок є відстанню від точки $${v.tochka ?? 'M'}$ до прямої $${v.priama}$?`,
    malunok: v.malunok(),
    vidpovid: `$${v.vidrizok}$`,
    varianty: r.peremishaty(v.usi).map((x) => `$${x}$`),
    pidkazka: `Шукай відрізок, перпендикулярний до $${v.priama}$. Котра з проєкцій перпендикулярна до цієї прямої?`,
    rozviazok: v.chomu,
  };
}

function kotryiKut(r: Vypadok): TrenZavdannia {
  const [umova, malunok, kut, inshi, chomu] = r.vybir<[string, () => string, string, string[], string]>([
    [PRYAMOK_TR, mPriamokTr, 'MCB', ['MBC', 'BMC', 'MCA', 'AMC'], `$AC$ — проєкція $MC$, і $BC \\perp AC$. ${TTP} $BC \\perp MC$.`],
    [RIVNOB_TR, mRivnobTr, 'MKC', ['MBC', 'MCB', 'AMK', 'MKA'], `$AK$ — медіана й висота, тож $BC \\perp AK$. ${TTP} $BC \\perp MK$.`],
    [PRYAMOK, mPriamok, 'MBC', ['MCB', 'BMC', 'MBA', 'AMC'], `$AB$ — проєкція $MB$, і $BC \\perp AB$. ${TTP} $BC \\perp MB$.`],
    [PRYAMOK, mPriamok, 'MDC', ['MCD', 'CMD', 'MDA', 'AMC'], `$AD$ — проєкція $MD$, і $CD \\perp AD$. ${TTP} $CD \\perp MD$.`],
    [KVADRAT, mKvadrat, 'SKD', ['SDC', 'SCD', 'OSK', 'SKO'], `$OK$ — проєкція $SK$, і $CD \\perp OK$. ${TTP} $CD \\perp SK$.`],
  ]);
  const k = (s: string) => `$\\angle ${s}$`;
  return {
    pytannia: `${umova} Котрий із кутів прямий?`,
    malunok: malunok(),
    vidpovid: k(kut),
    varianty: r.peremishaty([kut, ...r.peremishaty(inshi).slice(0, 3)]).map(k),
    pidkazka: 'Знайди похилу, проєкція якої перпендикулярна до сторони фігури.',
    rozviazok: `${chomu} Отже, кут $${kut}$ прямий.`,
  };
}

function chyPerpendykuliarni(r: Vypadok): TrenZavdannia {
  const tak = r.shans();
  const [f, p, q, , chomu] = r.vybir(
    (
      [
        ['$ABCD$ — ромб, $O$ — точка перетину діагоналей.', 'MO', 'BD', true, 'Проєкція похилої $MO$ лежить на діагоналі $AC$, а діагоналі ромба перпендикулярні.'],
        ['$ABCD$ — ромб.', 'MC', 'BD', true, 'Проєкція похилої $MC$ — діагональ $AC$, а діагоналі ромба перпендикулярні.'],
        ['$ABCD$ — ромб із кутом $A = 60°$.', 'MB', 'BC', false, 'Проєкція похилої $MB$ — сторона $AB$, а кут $ABC$ дорівнює $120°$, він не прямий.'],
        ['$ABCD$ — ромб із кутом $A = 60°$.', 'MD', 'CD', false, 'Проєкція похилої $MD$ — сторона $AD$, а кут $ADC$ дорівнює $120°$, він не прямий.'],
        ['$ABCD$ — прямокутник, $AB = 3$ см, $BC = 5$ см.', 'MC', 'BD', false, 'Проєкція похилої $MC$ — діагональ $AC$. Діагоналі прямокутника перпендикулярні, лише якщо це квадрат.'],
        ['$ABCD$ — прямокутник.', 'MB', 'BC', true, 'Проєкція похилої $MB$ — сторона $AB$, і $BC \\perp AB$.'],
        ['$ABCD$ — прямокутник.', 'MD', 'CD', true, 'Проєкція похилої $MD$ — сторона $AD$, і $CD \\perp AD$.'],
        ['$ABCD$ — квадрат, $O$ — точка перетину діагоналей.', 'MO', 'BD', true, 'Проєкція похилої $MO$ лежить на діагоналі $AC$, а діагоналі квадрата перпендикулярні.'],
        ['$ABCD$ — квадрат.', 'MC', 'CD', false, 'Проєкція похилої $MC$ — діагональ $AC$, а кут $ACD$ дорівнює $45°$.'],
        ['$ABC$ — трикутник із прямим кутом $C$.', 'MC', 'BC', true, 'Проєкція похилої $MC$ — катет $AC$, і $BC \\perp AC$.'],
        ['$ABC$ — трикутник із прямим кутом $C$.', 'MB', 'BC', false, 'Проєкція похилої $MB$ — гіпотенуза $AB$, а кут $ABC$ гострий.'],
        ['$ABC$ — рівносторонній трикутник, $K$ — середина $BC$.', 'MK', 'BC', true, 'Проєкція похилої $MK$ — медіана $AK$, вона ж і висота: $BC \\perp AK$.'],
        ['$ABC$ — рівносторонній трикутник.', 'MB', 'BC', false, 'Проєкція похилої $MB$ — сторона $AB$, а кут $ABC$ дорівнює $60°$.'],
      ] as [string, string, string, boolean, string][]
    ).filter((x) => x[3] === tak),
  );
  return {
    pytannia: `${f} Пряма $MA$ перпендикулярна до його площини. Чи перпендикулярні прямі $${p}$ і $${q}$?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: `Знайди проєкцію $${p}$ на площину фігури. Який кут вона утворює з прямою $${q}$?`,
    rozviazok: `${chomu} ${TTP} ${tak ? `і $${p} \\perp ${q}$` : `$${p}$ теж не перпендикулярна до $${q}$`}.`,
  };
}

function obernena(r: Vypadok): TrenZavdannia {
  const OB = 'За оберненою теоремою';
  const [umova, shcho, vidpovid, inshyi, chomu] = r.vybir<[string, string, string, string, string]>([
    ['Пряма $MA$ перпендикулярна до площини паралелограма $ABCD$, і $MB \\perp BC$.', 'паралелограм', 'прямокутник', 'ромб', `$AB$ — проєкція $MB$. ${OB} $BC \\perp AB$. Паралелограм із прямим кутом — прямокутник.`],
    ['Пряма $MA$ перпендикулярна до площини паралелограма $ABCD$, і $MD \\perp CD$.', 'паралелограм', 'прямокутник', 'ромб', `$AD$ — проєкція $MD$. ${OB} $CD \\perp AD$. Паралелограм із прямим кутом — прямокутник.`],
    ['Діагоналі паралелограма $ABCD$ перетинаються в точці $O$. Пряма $MA$ перпендикулярна до його площини, і $MO \\perp BD$.', 'паралелограм', 'ромб', 'прямокутник', `$AO$ — проєкція $MO$. ${OB} $BD \\perp AO$. Паралелограм, у якого діагоналі перпендикулярні, — ромб.`],
    ['Діагоналі паралелограма $ABCD$ перетинаються в точці $O$. Пряма $SO$ перпендикулярна до його площини, і $SA = SB$.', 'паралелограм', 'прямокутник', 'ромб', 'Рівні похилі мають рівні проєкції: $OA = OB$, тож діагоналі рівні. Паралелограм із рівними діагоналями — прямокутник.'],
    ['Пряма $MA$ перпендикулярна до площини трикутника $ABC$, $K$ — середина $BC$, і $MK \\perp BC$.', 'трикутник', 'рівнобедрений', 'прямокутний', `$AK$ — проєкція $MK$. ${OB} $BC \\perp AK$. Медіана $AK$ є й висотою, тож $AB = AC$.`],
    ['Пряма $MA$ перпендикулярна до площини трикутника $ABC$, і $MC \\perp BC$.', 'трикутник', 'прямокутний', 'рівнобедрений', `$AC$ — проєкція $MC$. ${OB} $BC \\perp AC$, тож кут $C$ прямий.`],
    ['Пряма $MA$ перпендикулярна до площини трикутника $ABC$, і $MB \\perp BC$.', 'трикутник', 'прямокутний', 'рівнобедрений', `$AB$ — проєкція $MB$. ${OB} $BC \\perp AB$, тож кут $B$ прямий.`],
    ['Пряма $MA$ перпендикулярна до площини трикутника $ABC$, і $MB = MC$.', 'трикутник', 'рівнобедрений', 'прямокутний', 'Рівні похилі з однієї точки мають рівні проєкції: $AB = AC$.'],
  ]);
  return {
    pytannia: `${umova} Який це ${shcho}?`,
    vidpovid,
    varianty: [...[vidpovid, inshyi].sort(), 'будь-який'],
    pidkazka: 'Знайди проєкції похилих на площину фігури. Що про них можна сказати?',
    rozviazok: chomu,
  };
}

function kudyPadaie(r: Vypadok): TrenZavdannia {
  const [de, vidpovid, inshi, chomu] = r.vybir<[string, string, string[], string]>([
    [`від усіх вершин ${r.vybir(['гострокутного трикутника', 'тупокутного трикутника', "правильного п'ятикутника", 'правильного шестикутника'])}`, 'центр описаного кола', ['центр вписаного кола', 'середина сторони'], 'Рівні похилі мають рівні проєкції, тож $O$ однаково віддалена від вершин.'],
    [`від усіх сторін ${r.vybir(['гострокутного трикутника', 'прямокутного трикутника', 'тупокутного трикутника'])}`, 'центр вписаного кола', ['центр описаного кола', 'точка перетину медіан'], 'Проєкції рівних перпендикулярів до сторін рівні й теж перпендикулярні до сторін. Отже, $O$ однаково віддалена від сторін.'],
    ['від усіх вершин прямокутного трикутника', 'середина гіпотенузи', ['вершина прямого кута', 'центр вписаного кола'], 'Рівні похилі мають рівні проєкції, тож $O$ — центр описаного кола. У прямокутному трикутнику це середина гіпотенузи.'],
    ['від усіх вершин прямокутника', 'точка перетину діагоналей', ['вершина прямокутника', 'середина сторони'], 'Рівні похилі мають рівні проєкції: $OA = OB = OC = OD$. Так віддалена від вершин точка перетину діагоналей.'],
  ]);
  const t = r.vybir(['S', 'M', 'K', 'P']);
  return {
    pytannia: `Точка $${t}$ рівновіддалена ${de}. $${t}O$ — перпендикуляр до його площини. Де лежить точка $O$?`,
    vidpovid,
    varianty: r.peremishaty([vidpovid, ...inshi]),
    pidkazka: 'Рівні похилі мають рівні проєкції. Від чого тоді однаково віддалена точка $O$?',
    rozviazok: chomu,
  };
}

// ——— Рівень 3: відстані в просторі ———

/** Прямокутні трикутники з обома порядками катетів. */
const USI = TRIIKY.flatMap(([a, b, c]) => [[a, b, c], [b, a, c]]);
/** Рівнобедрений трикутник: бічна b, основа 2p, висота k; перпендикуляр h, відстань m. */
const RIVNOBEDRENI = USI.filter(([p]) => p <= 24).flatMap(([p, k, b]) => zKatetom(k).map(([h, m]) => ({ p, k, b, h, m })));

function rivnobedrenyi(r: Vypadok): TrenZavdannia {
  const { p, k, b, h, m } = r.vybir(RIVNOBEDRENI);
  const pochatok = `У трикутнику $ABC$ сторони $AB = AC = ${b}$ см, $BC = ${2 * p}$ см. Пряма $MA$ перпендикулярна до площини трикутника.`;
  const vysota = `Проведемо $AK \\perp BC$. $K$ — середина $BC$, тож $BK = ${2 * p} : 2 = ${p}$ см і $AK = ${zPifahora(b, p, '-', k)}. ${TTP} $MK \\perp BC$, тож $MK$ — відстань до $BC$.`;
  const pidkazka = 'Проведи висоту $AK$ до основи. Вона є й медіаною. Чому тоді $MK$ перпендикулярна до $BC$?';
  if (r.shans(0.65))
    return {
      pytannia: `${pochatok} $MA = ${h}$ см. Знайди відстань від точки $M$ до прямої $BC$.`,
      malunok: rivnobedrenyiIPerpendykuliar({ pidpysy: { AB: `${b} см`, BC: `${2 * p} см`, MA: `${h} см` } }),
      vidpovid: m,
      odynytsi: 'см',
      pidkazka,
      rozviazok: `${vysota} $MK = ${zPifahora(h, k, '+', m)}.`,
    };
  return {
    pytannia: `${pochatok} Відстань від точки $M$ до прямої $BC$ дорівнює $${m}$ см. Знайди $MA$.`,
    malunok: rivnobedrenyiIPerpendykuliar({ pidpysy: { AB: `${b} см`, BC: `${2 * p} см`, MA: '?' } }),
    vidpovid: h,
    odynytsi: 'см',
    pidkazka,
    rozviazok: `${vysota} $MA = ${zPifahora(m, k, '-', h)}.`,
  };
}

const PRIAMOKUTNI = USI.flatMap(([k, a, c]) => zKatetom(k).map(([h, m]) => ({ k, a, c, h, m })));
function priamokutnyi(r: Vypadok): TrenZavdannia {
  const { k, a, c, h, m } = r.vybir(PRIAMOKUTNI);
  return {
    pytannia: `У трикутнику $ABC$ кут $C$ прямий, $AB = ${c}$ см, $BC = ${a}$ см. Пряма $MA$ перпендикулярна до площини трикутника, $MA = ${h}$ см. Знайди відстань від точки $M$ до прямої $BC$.`,
    malunok: priamokutnyiTrykutnykIPerpendykuliar({ pidpysy: { AB: `${c} см`, BC: `${a} см`, MA: `${h} см` } }),
    vidpovid: m,
    odynytsi: 'см',
    pidkazka: 'Котра сторона трикутника перпендикулярна до $BC$? Вона і є проєкцією потрібної похилої.',
    rozviazok: `$BC \\perp AC$, тож ${TTP.toLowerCase()} $BC \\perp MC$: відстань — це $MC$. $AC = ${zPifahora(c, a, '-', k)}. $MC = ${zPifahora(h, k, '+', m)}.`,
  };
}

function vidVershyny(r: Vypadok): TrenZavdannia {
  const [h, k, m] = triika(r);
  let insha = k;
  while (insha === k || insha > 3 * k || k > 3 * insha) insha = r.chyslo(3, 40);
  const doCD = r.shans();
  const [ab, bc] = doCD ? [insha, k] : [k, insha];
  const [pr, v] = doCD ? ['CD', 'D'] : ['BC', 'B'];
  const [st] = doCD ? ['AD'] : ['AB'];
  return {
    pytannia: `Сторони прямокутника $ABCD$: $AB = ${ab}$ см, $BC = ${bc}$ см. Пряма $MA$ перпендикулярна до площини прямокутника, $MA = ${h}$ см. Знайди відстань від точки $M$ до прямої $${pr}$.`,
    malunok: priamokutnykIPerpendykuliar({ pidpysy: { AB: `${ab} см`, BC: `${bc} см`, MA: `${h} см` } }),
    vidpovid: m,
    odynytsi: 'см',
    pidkazka: `Котра сторона виходить із точки $A$ і перпендикулярна до $${pr}$?`,
    rozviazok: `$${pr} \\perp ${st}$, тож ${TTP.toLowerCase()} $${pr} \\perp M${v}$: відстань — це $M${v}$. $${st} = ${doCD ? `BC = ${k}` : k}$ см. $M${v} = ${zPifahora(h, k, '+', m)}.`,
  };
}

function vidTsentra(r: Vypadok): TrenZavdannia {
  const [h, k, m] = triika(r);
  const kvadrat = r.shans(0.4);
  let q = k;
  if (!kvadrat) while (q === k || q > 3 * k || k > 3 * q) q = r.chyslo(3, 35);
  const doCD = r.shans();
  // До CD — половина сторони AD, до AD — половина сторони CD.
  const [ad, cd] = doCD ? [2 * k, 2 * q] : [2 * q, 2 * k];
  const pr = doCD ? 'CD' : 'AD';
  return {
    pytannia: `${kvadrat ? `Сторона квадрата $ABCD$ дорівнює $${2 * k}$ см` : `Сторони прямокутника $ABCD$: $AD = ${ad}$ см, $CD = ${cd}$ см`}. $O$ — точка перетину діагоналей, пряма $SO$ перпендикулярна до площини ${kvadrat ? 'квадрата' : 'прямокутника'}, $SO = ${h}$ см. Знайди відстань від точки $S$ до прямої $${pr}$.`,
    malunok: kvadratITochka({ pidpysy: { SO: `${h} см`, AD: `${ad} см`, ...(kvadrat ? {} : { CD: `${cd} см` }) } }),
    vidpovid: m,
    odynytsi: 'см',
    pidkazka: `Проведи з точки $O$ перпендикуляр до $${pr}$. Половині якої сторони він дорівнює?`,
    rozviazok: `Проведемо $OK \\perp ${pr}$. $OK$ паралельний ${doCD ? '$AD$' : '$CD$'}, тож $OK = ${2 * k} : 2 = ${k}$ см. ${TTP} $SK \\perp ${pr}$, тож $SK = ${zPifahora(h, k, '+', m)}.`,
  };
}

function romb(r: Vypadok): TrenZavdannia {
  const [h, k, m] = triika(r);
  const kut = r.vybir([30, 150]);
  const pr = r.vybir(['BC', 'CD']);
  return {
    pytannia: `Сторона ромба $ABCD$ дорівнює $${2 * k}$ см, ${kut === 30 ? 'гострий' : 'тупий'} кут $${kut}°$. Пряма $MA$ перпендикулярна до площини ромба, $MA = ${h}$ см. Знайди відстань від точки $M$ до прямої $${pr}$.`,
    vidpovid: m,
    odynytsi: 'см',
    pidkazka: 'Проведи з точки $A$ висоту ромба до цієї прямої. Який катет лежить навпроти кута $30°$?',
    rozviazok: `Проведемо висоту ромба $AK \\perp ${pr}$. ${kut === 150 ? 'Гострий кут ромба $180° - 150° = 30°$, а катет' : 'Катет'} навпроти кута $30°$ удвічі коротший за гіпотенузу, тож $AK = ${2 * k} : 2 = ${k}$ см. ${TTP} $MK \\perp ${pr}$. $MK = ${zPifahora(h, k, '+', m)}.`,
  };
}

/** Прямокутні трикутники зі сторонами a, b, c і [радіус, висота точки S, відстань від S]. */
const BILSHI = [...TRIIKY, [24, 32, 40], [27, 36, 45], [21, 28, 35]] as (readonly [number, number, number])[];
const VPYSANI = BILSHI.flatMap(([a, b, c]) => zKatetom((a + b - c) / 2, 40).map(([h, d]) => ({ a, b, c, R: (a + b - c) / 2, h, d })));
const OPYSANI = BILSHI.filter(([, , c]) => c % 2 === 0).flatMap(([a, b, c]) => zKatetom(c / 2, 40).map(([h, d]) => ({ a, b, c, R: c / 2, h, d })));

function vpysane(r: Vypadok): TrenZavdannia {
  const { a, b, c, R, h, d } = r.vybir(VPYSANI);
  const vidstan = r.shans();
  const radius = `$S$ лежить над центром $O$ вписаного кола. Гіпотенуза $${zPifahora(a, b, '+', c)}, радіус $r = \\frac{${a} + ${b} - ${c}}{2} = ${R}$ см.`;
  return {
    pytannia: `Катети прямокутного трикутника дорівнюють $${a}$ см і $${b}$ см. Точка $S$ рівновіддалена від його сторін${vidstan ? `: до кожної з них $${d}$ см. Знайди відстань від точки $S$ до площини трикутника.` : `, а відстань від неї до площини трикутника дорівнює $${h}$ см. Знайди відстань від точки $S$ до сторін трикутника.`}`,
    malunok: tochkaNadVpysanym({ linii: ['SK'], vPloshchyni: ['OK'], pidpysy: vidstan ? { SK: `${d} см`, SO: '?' } : { SK: '?', SO: `${h} см` } }),
    vidpovid: vidstan ? h : d,
    odynytsi: 'см',
    pidkazka: 'Над якою точкою трикутника лежить $S$? Радіус вписаного кола прямокутного трикутника: від суми катетів відніми гіпотенузу й поділи на 2.',
    rozviazok: `${radius} ${vidstan ? `$SO = ${zPifahora(d, R, '-', h)}` : `$SK = ${zPifahora(h, R, '+', d)}`}.`,
  };
}

function opysane(r: Vypadok): TrenZavdannia {
  const { a, b, c, R, h, d } = r.vybir(OPYSANI);
  const vidstan = r.shans();
  return {
    pytannia: `Катети прямокутного трикутника $ABC$ дорівнюють $${a}$ см і $${b}$ см. Точка $S$ рівновіддалена від його вершин${vidstan ? `, $SC = ${d}$ см. Знайди відстань від точки $S$ до площини трикутника.` : `, а відстань від неї до площини трикутника дорівнює $${h}$ см. Знайди $SC$.`}`,
    malunok: tochkaNadOpysanym({ linii: ['SC'], vPloshchyni: ['OC'], pidpysy: vidstan ? { SC: `${d} см`, SO: '?' } : { SC: '?', SO: `${h} см` } }),
    vidpovid: vidstan ? h : d,
    odynytsi: 'см',
    pidkazka: 'Точка $S$ лежить над центром описаного кола. Де він у прямокутному трикутнику?',
    rozviazok: `$S$ лежить над центром описаного кола, тобто над серединою гіпотенузи. Гіпотенуза $${zPifahora(a, b, '+', c)}, тож $OC = ${c} : 2 = ${R}$ см. ${vidstan ? `$SO = ${zPifahora(d, R, '-', h)}` : `$SC = ${zPifahora(h, R, '+', d)}`}.`,
  };
}

/** Висота над землею і дві відстані по землі: до ближнього й дальнього краю. */
const KRAI = PARY.filter(({ h, a, b }) => b[0] - a[0] >= 4 && b[0] - a[0] <= 22 && h >= 8);
function lampa(r: Vypadok): TrenZavdannia {
  const { h, a: [p1, l1], b: [p2, l2] } = r.vybir(KRAI);
  const nadDorohoiu = h <= 16;
  const w = p2 - p1;
  const m = (x: number) => `$${x}$ м`;
  const s = nadDorohoiu
    ? { hto: `Лампа висить на висоті ${m(h)}.`, pid: 'Стовп із лампою стоїть', shyr: 'ширина дороги', vid: 'від лампи', blyzhnii: 'ближнього краю дороги', dalnii: 'дальнього краю дороги', krai: 'Краї дороги' }
    : { hto: `Дрон завис на висоті ${m(h)}.`, pid: 'Точка під ним лежить', shyr: 'ширина річки', vid: 'від дрона', blyzhnii: 'ближнього берега', dalnii: 'дальнього берега', krai: 'Береги річки' };
  const vyd = r.chyslo(1, 3);
  if (vyd === 1)
    return {
      pytannia: `${s.hto} Відстань від ${nadDorohoiu ? 'неї' : 'нього'} до ${nadDorohoiu ? 'прямого краю дороги' : 'прямого берега річки'} ${m(l1)}. За скільки метрів від ${nadDorohoiu ? 'дороги стоїть стовп із лампою' : 'берега лежить точка землі під дроном'}?`,
      malunok: tryPerpendykuliary({ pidpysy: { AH: `${h} м`, AM: `${l1} м`, HM: '?' } }),
      vidpovid: p1,
      odynytsi: 'м',
      pidkazka: 'Відстань до прямої — перпендикулярна до неї похила. Що тоді можна сказати про її проєкцію?',
      rozviazok: `Відстань $AM$ перпендикулярна до прямої $a$. За оберненою теоремою проєкція $HM$ теж перпендикулярна до $a$, тож це й є відстань по землі. $HM = ${zPifahora(l1, h, '-', p1, 'м')}.`,
    };
  const dali = `${s.krai} паралельні, тож до дальнього веде той самий перпендикуляр: $${p1} + ${w} = ${p2}$ м. ${TTP} шукана відстань $${zPifahora(h, p2, '+', l2, 'м')}.`;
  if (vyd === 2)
    return {
      pytannia: `${s.hto} ${s.pid} за ${m(p1)} від ${s.blyzhnii}, ${s.shyr} ${m(w)}. Яка відстань ${s.vid} до ${s.dalnii}?`,
      vidpovid: l2,
      odynytsi: 'м',
      pidkazka: 'Спершу знайди відстань по землі до дальнього краю, а тоді застосуй теорему Піфагора.',
      rozviazok: dali,
    };
  return {
    pytannia: `${s.hto} Відстань від ${nadDorohoiu ? 'неї' : 'нього'} до ${s.blyzhnii} ${m(l1)}, ${s.shyr} ${m(w)}. Яка відстань ${s.vid} до ${s.dalnii}?`,
    vidpovid: l2,
    odynytsi: 'м',
    pidkazka: 'Спершу знайди по землі відстань до ближнього краю, потім додай ширину.',
    rozviazok: `По землі до ближнього краю $${zPifahora(l1, h, '-', p1, 'м')}. ${dali}`,
  };
}

export default {
  rivni: ['похила, проєкція, перпендикуляр', 'котрий кут прямий', 'відстані в просторі'],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([odnaPokhyla, dviPokhyli, dviPokhyli, porivniannia, mozhlyvaDovzhyna, kutPokhyloi])(r);
    if (riven === 2) return r.vybir([vidstanDoPriamoi, kotryiKut, chyPerpendykuliarni, obernena, kudyPadaie])(r);
    return r.vybir([rivnobedrenyi, priamokutnyi, vidVershyny, vidTsentra, romb, vpysane, opysane, lampa, lampa])(r);
  },
} satisfies Henerator;
