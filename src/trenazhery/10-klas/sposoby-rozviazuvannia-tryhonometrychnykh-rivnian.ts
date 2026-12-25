// Способи розв'язування тригонометричних рівнянь (10 клас, додаткова тема програми): яке t підходить після заміни, заміна cos²x і cos 2x,
// добуток дорівнює нулю, тангенс з однорідного рівняння, вибір способу; загублені корені, скільки коренів за оберт, рівняння за точками
// на колі, котре рівняння однорідне, чи можна ділити на cos²x, число праворуч, рівняння другого степеня; найменший додатний корінь, сума коренів, повний запис
// розв'язків, дальність і висота кидка, ящик на похилій дошці.
import { nsd, skilky, VIKNO, zVelykoi, type Henerator, type TrenZavdannia, type Vypadok } from '../dopomoha.ts';
import { drib, naprykl } from '../kutChverti.ts';
import { tochkyNaKoli } from '../priamiNaKoli.ts';
import { ark, kotryiZapys, odnaSeriia, plusMinus, serii, texSeriiaHrad, zapysRozv, zChereduvanniam, ZNACH_SC, ZNACH_T, type SC, type Zapys } from '../rivnianniaTryh.ts';
import {
  dobutokNul,
  INSHA,
  koreniRazom,
  kvadratne,
  MOZHLYVI,
  NEMOZHLYVI,
  odnoridne1,
  odnoridne2,
  podviinyiZMnozhnykom,
  sumaNul,
  texMnozhnyk,
  texNP,
  texR,
  texSuma,
  texTrychlen,
  trychlen,
  zapysNP,
  type NP,
  type Rac,
  type Rivniannia,
  type Vyhliad,
} from '../sposobyTryh.ts';
import { chysloZ, TEXF, texZ, type Tochne } from '../tochni.ts';

const NAZVA: Record<SC, string> = { sin: 'синус', cos: 'косинус' };
const ROD: Record<SC, string> = { sin: 'синуса', cos: 'косинуса' };
const fSC = (r: Vypadok) => r.vybir(['sin', 'cos'] as const);
const NUL: Tochne = { z: 0, n: 1, d: 1 };
/** Табличні значення з двома точками за оберт. */
const ZVYCHAINI = ZNACH_SC.filter((a) => a.z && !(a.n === 1 && a.d === 1));
const NE_NUL_T = ZNACH_T.filter((a) => a.z);
/** Корені однієї серії в градусах: «$30° + 360°n$ і $150° + 360°n$». */
const seriiHrad = ({ f, a, m = 1 }: NP) => {
  const { kuty, period } = serii(f, a);
  return kuty.map((g) => `$${texSeriiaHrad(g / m, period / m, period === 360 ? 'n' : 'k')}$`).join(' і ');
};
const hr = (x: number[]) => x.map((g) => `$${String(g).replace('.', '{,}')}°$`).join(', ');

/** Два корені t₁, t₂ квадратного рівняння: перший можливий, другий — ні. */
function odyn(r: Vypadok): [Rac, Rac] {
  for (;;) {
    const [t1, t2] = [r.vybir(MOZHLYVI), r.vybir(NEMOZHLYVI)];
    // Без квадратів різниць на зразок t² − 4 і без надто великих чисел.
    if (t1[0] * t2[1] + t2[0] * t1[1] !== 0 && t1[1] * t2[1] <= 4 && Math.abs(t1[0] * t2[0]) <= 5) return [t1, t2];
  }
}
/** Обидва корені можливі й різні. */
function dva(r: Vypadok): [Rac, Rac] {
  const [a, b] = r.peremishaty(MOZHLYVI).slice(0, 2);
  return a[0] * b[1] + b[0] * a[1] === 0 ? dva(r) : [a, b];
}

// ——— Рівень 1 ———

function yakeT(r: Vypadok): TrenZavdannia {
  const f = fSC(r);
  const [t1, t2] = odyn(r);
  const v = kvadratne(f, t1, t2, 'odna');
  const d = drib(t1);
  return {
    pytannia: `У рівнянні $${v.tex}$ заміни $${TEXF[f]} x$ на $t$ і розв'яжи квадратне рівняння. Який із двох його коренів підходить? ${t1[1] === 1 ? '' : naprykl(d)}`.trim(),
    ...d,
    nevidome: '$t$',
    pidkazka: `Знайди обидва корені через дискримінант. А які значення може мати ${NAZVA[f]}?`,
    rozviazok: `$${texTrychlen(v.trychlen, 't')} = 0$, корені $${texR(t1)}$ і $${texR(t2)}$. ${zVelykoi(NAZVA[f])} лежить від $-1$ до $1$, тож підходить лише $t = ${texR(t1)}$.`,
  };
}

/** Заміна cos²x = 1 − sin²x або cos 2x: яке число лишиться без функції. */
function zaminaFunktsii(r: Vypadok): TrenZavdannia {
  for (;;) {
    const f = fSC(r);
    const podviinyi = r.shans(0.4);
    // q·g² + b·f + c = 0 → −q·f² + b·f + (c + q); для cos 2x — −2q·sin² або 2q·cos².
    const q = podviinyi ? r.vybir([1, 1, 2]) : r.krim(1, 6, []);
    const b = r.krim(-7, 7, [0]);
    const c = r.krim(-9, 9, [0]);
    const [F, G] = [TEXF[f], TEXF[INSHA[f]]];
    const vilnyi = podviinyi ? (f === 'sin' ? c + q : c - q) : c + q;
    if (!vilnyi || Math.abs(vilnyi) === Math.abs(c)) continue;
    const zliva = texTrychlen([q, b, c], `${F} x`, podviinyi ? '\\cos 2x' : `${G}^2 x`);
    const kv = podviinyi && f === 'cos' ? 2 * q : podviinyi ? -2 * q : -q;
    const pochatok = texTrychlen([kv, b, 0], `${F} x`, `${F}^2 x`);
    const formula = podviinyi ? (f === 'sin' ? '\\cos 2x = 1 - 2\\sin^2 x' : '\\cos 2x = 2\\cos^2 x - 1') : `${G}^2 x = 1 - ${F}^2 x`;
    const dodaie = podviinyi && f === 'cos' ? -q : q;
    return {
      pytannia: `У рівнянні $${zliva} = 0$ лиши тільки ${NAZVA[f]}. Яке число у віконці?`,
      vyraz: `$${pochatok} ${vilnyi < 0 ? '-' : '+'} \\square = 0$`,
      vidpovid: Math.abs(vilnyi),
      nevidome: VIKNO,
      pidkazka: podviinyi ? `Запиши косинус подвійного кута через ${NAZVA[f]}.` : 'Згадай основну тотожність: сума квадратів синуса й косинуса дорівнює 1.',
      rozviazok: `$${formula}$${q === 1 ? '' : `. Множимо на $${q}$`}. Число без функції: $${c} ${dodaie < 0 ? '-' : '+'} ${Math.abs(dodaie)} = ${vilnyi}$. Рівняння: $${pochatok} ${vilnyi < 0 ? '-' : '+'} ${Math.abs(vilnyi)} = 0$.`,
    };
  }
}

/** На які два рівняння розпадається добуток. */
function rozpad(r: Vypadok): TrenZavdannia {
  const g = fSC(r);
  const f = r.shans(0.75) ? INSHA[g] : g;
  const a = r.vybir(ZVYCHAINI);
  const [p, q]: NP[] = [{ f: g, a: NUL }, { f, a }];
  const v = dobutokNul(p, q);
  const [nul, druhe] = [`${TEXF[g]} x = 0`, texNP(q)];
  const chysl = `${a.z < 0 ? '-' : ''}${a.n === 1 ? '1' : `\\sqrt{${a.n}}`}`;
  const knopky = {
    tak: `$${nul}$ або $${druhe}$`,
    lyshe: `лише $${druhe}$`,
    znak: `$${nul}$ або $${TEXF[f]} x = ${texZ({ ...a, z: -a.z as Tochne['z'] })}$`,
    koef: `$${nul}$ або $${TEXF[f]} x = ${chysl}$`,
  };
  return {
    pytannia: `Рівняння $${v.tex}$. До яких найпростіших рівнянь воно зводиться?`,
    vidpovid: knopky.tak,
    varianty: r.peremishaty(Object.values(knopky)),
    pidkazka: 'Добуток дорівнює нулю, коли нулю дорівнює хоча б один із множників. Прирівняй до нуля кожен.',
    rozviazok: `Або $${nul}$, або $${texMnozhnyk(q)} = 0$, тобто $${druhe}$.`,
  };
}

/** Найменший додатний корінь однорідного рівняння першого степеня. */
function odnoridneKut(r: Vypadok): TrenZavdannia {
  const a = r.vybir(NE_NUL_T);
  const v = odnoridne1(r, a);
  const [k] = koreniRazom(v.np, 1);
  const g = ark('tg', a);
  return {
    pytannia: `Знайди найменший додатний корінь рівняння $${v.tex}$. Відповідь — у градусах.`,
    vidpovid: k,
    odynytsi: '°',
    pidkazka: 'Поділи обидві частини на cos x. Яка одна функція лишиться?',
    rozviazok: `${v.kroky} ${g < 0 ? `Кут $${g}°$ від'ємний, а тангенс повторюється через $180°$: $${g}° + 180° = ${k}°$.` : `Найменший додатний кут $${k}°$.`}`,
  };
}

/** 2 sin x − 5 cos x = 0: чому дорівнює tg x. */
function odnoridneTg(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b] = [r.chyslo(2, 9), r.krim(-9, 9, [0])];
    if (Math.abs(b) % a === 0 || a % Math.abs(b) === 0) continue;
    const d = drib([-b, a]);
    const rivnist = r.shans(0.4);
    const [s, c] = [{ c: a, s: 1 }, { c: b, k: 1 }];
    return {
      pytannia: `Чому дорівнює $\\tg x$, якщо $${rivnist ? `${texSuma([s])} = ${texSuma([{ ...c, c: -b }])}` : `${texSuma([s, c])} = 0`}$? ${naprykl(d)}`,
      ...d,
      nevidome: '$\\tg x$',
      pidkazka: 'Тангенс — це синус, поділений на косинус. На що треба поділити обидві частини?',
      rozviazok: `Ділимо на $\\cos x$, він тут не нуль: $${texTrychlen([0, a, b], '\\tg x')} = 0$, тож $\\tg x = ${d.pokaz.slice(1, -1)}$.`,
    };
  }
}

const SPOSOBY = ['заміна', 'спільний множник', 'ділення на cos x або cos² x'] as const;
type Sposib = (typeof SPOSOBY)[number];
const CHOMU: Record<Sposib, string> = {
  заміна: 'Усе можна записати через одну функцію, тож позначаємо її $t$ і маємо квадратне рівняння.',
  'спільний множник': 'Перенеси все вліво, щоб справа був нуль, і винеси спільний множник за дужки. Поділити на нього не можна: загубляться корені.',
  'ділення на cos x або cos² x': 'Усі доданки одного степеня щодо $\\sin x$ і $\\cos x$, а справа нуль. Рівняння однорідне: ділимо, і лишається тангенс.',
};
/** Рівняння, для якого зручний саме цей спосіб. */
function zaSposobom(r: Vypadok, s: Sposib): string {
  if (s === 'заміна') return kvadratne(fSC(r), ...odyn(r), r.vybir<Vyhliad>(['odna', 'kvadrat', 'kvadrat'])).tex;
  if (s === 'спільний множник') {
    const g = fSC(r);
    if (r.shans()) return podviinyiZMnozhnykom(g, r.vybir(ZVYCHAINI), r.shans()).tex;
    const [c, k] = [r.chyslo(1, 5), r.krim(-7, 7, [0])];
    return `${texSuma([{ c, s: 1, k: 1 }, g === 'sin' ? { c: k, s: 1 } : { c: k, k: 1 }])} = 0`;
  }
  return r.shans() ? odnoridne1(r, r.vybir(NE_NUL_T)).tex : odnoridne2(r.vybir<Rac>([[1, 1], [-1, 1]]), r.vybir<Rac>([[2, 1], [-2, 1], [3, 1], [-3, 1], [1, 2], [4, 1], [-4, 1]])).tex;
}
function yakyiSposib(r: Vypadok): TrenZavdannia {
  const s = r.vybir(SPOSOBY);
  const tex = zaSposobom(r, s);
  const podviinyi = tex.includes('\\sin 2x');
  return {
    pytannia: `Рівняння $${tex}$. З чого зручно почати?`,
    vidpovid: s,
    varianty: [...SPOSOBY],
    pidkazka: `${podviinyi ? 'Спершу розпиши синус подвійного кута. ' : ''}Перевір по черзі. Чи вистачить однієї функції? Чи є в усіх доданках спільний множник? Чи всі доданки одного степеня?`,
    rozviazok: `${podviinyi ? '$\\sin 2x = 2\\sin x\\cos x$. ' : ''}${CHOMU[s]}`,
  };
}

// ——— Рівень 2 ———

const [PIVK, PIK]: Zapys[] = [odnaSeriia(90, 180), odnaSeriia(0, 180)];
/** Учень поділив на функцію: які корені він загубив. */
function zahubleni(r: Vypadok): TrenZavdannia {
  const g = fSC(r);
  const a = r.vybir(ZVYCHAINI);
  const G = `${TEXF[g]} x`;
  const f = INSHA[g];
  let [tex, lyshylos] = ['', ''];
  if (r.shans(0.6)) {
    const v = podviinyiZMnozhnykom(g, a, false);
    // sin 2x = √3·cos x після ділення на cos x — це 2 sin x = √3 (усі значення тут зі знаменником 2).
    [tex, lyshylos] = [v.tex, `2${TEXF[f]} x = ${texSuma([{ c: a.z, r: a.n }])}`];
  } else {
    // sin²x = √3·sin x cos x: ділення на sin x лишає однорідне рівняння.
    const t = r.vybir(NE_NUL_T);
    const [kv, dob] = g === 'sin' ? [{ c: 1, s: 2 }, { s: 1, k: 1 }] : [{ c: 1, k: 2 }, { s: 1, k: 1 }];
    const chysl = { c: t.d === 1 ? t.z : t.z, r: t.n };
    if (t.d !== 1) return zahubleni(r);
    [tex, lyshylos] = [`${texSuma([kv])} = ${texSuma([{ ...chysl, ...dob }])}`, `${G} = ${texSuma([{ ...chysl, [f === 'sin' ? 's' : 'k']: 1 }])}`];
  }
  const [prav, chuzhyi] = g === 'sin' ? [PIK, PIVK] : [PIVK, PIK];
  const khybni = [chuzhyi, g === 'sin' ? odnaSeriia(0, 360) : odnaSeriia(90, 360), g === 'sin' ? odnaSeriia(180, 360) : odnaSeriia(0, 360), odnaSeriia(45, 180)];
  return {
    pytannia: `У рівнянні $${tex}$ обидві частини поділили на $${G}$ і отримали $${lyshylos}$. Які корені загубили?`,
    ...kotryiZapys(r, prav, khybni),
    pidkazka: `Ділити на нуль не можна, тож зникли ті кути, для яких $${G} = 0$. Котрі це?`,
    rozviazok: `Якщо $${G} = 0$, то обидві частини рівняння дорівнюють нулю, тож це корені: $x = ${prav.tex}$. Після ділення їх не стало. Треба було винести $${G}$ за дужки.`,
  };
}

function skilkyKoreniv(r: Vypadok): TrenZavdannia {
  const vyd = r.chyslo(1, 4);
  let v: Rivniannia;
  if (vyd === 1) v = kvadratne(fSC(r), ...odyn(r), 'odna');
  else if (vyd === 2) v = kvadratne(fSC(r), ...dva(r), 'odna');
  else if (vyd === 3) {
    const g = fSC(r);
    // У другому множнику значення буває й неможливим: 2cos x + 3.
    if (r.shans(0.35)) {
      const n = r.vybir([3, 5, -3, -5]);
      v = {
        tex: `${TEXF[g]} x(2${TEXF[INSHA[g]]} x ${n < 0 ? '+' : '-'} ${Math.abs(n)}) = 0`,
        riznytsia: () => 0,
        np: [{ f: g, a: NUL }],
        kroky: `Або $${TEXF[g]} x = 0$, або $${TEXF[INSHA[g]]} x = ${texR([n, 2])}$, але ${NAZVA[INSHA[g]]} таким не буває.`,
      };
    } else v = dobutokNul({ f: g, a: NUL }, { f: INSHA[g], a: r.vybir(ZNACH_SC.filter((x) => x.z)) });
  } else {
    const [f, g] = r.peremishaty(['sin', 'cos'] as const);
    v = dobutokNul({ f, a: r.vybir(ZVYCHAINI) }, { f: g, a: r.vybir(ZNACH_SC.filter((x) => x.z)) });
  }
  const kk = koreniRazom(v.np);
  return {
    pytannia: `Скільки коренів має рівняння $${v.tex}$, якщо $0° \\le x < 360°$?`,
    vidpovid: kk.length,
    pidkazka: 'Зведи до найпростіших рівнянь. Уяви коло: скільки точок дає кожне з них і чи немає спільних?',
    rozviazok: `${v.kroky} На одному оберті: ${hr(kk)}. Усього ${skilky(kk.length, 'корінь', 'корені', 'коренів')}.`,
  };
}

/** На колі позначено всі корені: котре це рівняння. */
function zaTochkamy(r: Vypadok): TrenZavdannia {
  for (;;) {
    const bud = () => {
      const g = fSC(r);
      return dobutokNul({ f: g, a: r.vybir(ZNACH_SC.filter((x) => x.n === 1 && x.d === 1)) }, { f: r.shans(0.7) ? INSHA[g] : g, a: r.vybir(ZVYCHAINI) });
    };
    const vsi = [bud(), bud(), bud(), bud()];
    const tochky = vsi.map((v) => koreniRazom(v.np));
    if (new Set(tochky.map(String)).size < 4 || tochky[0].length < 3) continue;
    const knopka = (v: Rivniannia) => `$${v.tex}$`;
    return {
      pytannia: 'На колі позначено всі корені рівняння. Котре це рівняння?',
      malunok: tochkyNaKoli(tochky[0], `Коло радіуса 1, на ньому точки з кутами ${tochky[0].map((g) => `${g}°`).join(', ')}`),
      vidpovid: knopka(vsi[0]),
      varianty: r.peremishaty(vsi).map(knopka),
      pidkazka: 'Дві точки на одній висоті мають однаковий синус, а дві точки одна під одною — однаковий косинус.',
      rozviazok: `${vsi[0].kroky} Корені першого рівняння: ${hr(koreniRazom([vsi[0].np[0]]))}; корені другого: ${hr(koreniRazom([vsi[0].np[1]]))}. Саме ці точки й позначено.`,
    };
  }
}

function kotreOdnoridne(r: Vypadok): TrenZavdannia {
  const n = () => r.krim(-6, 6, [0, 1, -1]);
  const tak = r.shans(0.45)
    ? `$${texSuma([{ c: r.chyslo(2, 7), s: 1 }, { c: n(), k: 1 }])} = 0$`
    : `$${texSuma([{ c: r.chyslo(1, 5), s: 2 }, { c: n(), s: 1, k: 1 }, { c: n(), k: 2 }])} = 0$`;
  const ni = new Set<string>();
  while (ni.size < 3) {
    ni.add(
      `$${r.vybir([
        () => `${texSuma([{ c: r.chyslo(1, 5), s: 1 }, { c: n(), k: 1 }])} = ${r.vybir([1, 2, 3])}`,
        () => `${texSuma([{ c: r.chyslo(1, 5), s: 2 }, { c: n(), k: 1 }])} = 0`,
        () => `${texSuma([{ c: r.chyslo(1, 5), k: 2 }, { c: n(), s: 1 }, { c: n() }])} = 0`,
        () => `${texSuma([{ c: r.chyslo(1, 5), s: 1, k: 1 }, { c: n(), k: 1 }])} = 0`,
        () => `${texSuma([{ c: r.chyslo(2, 5), s: 2 }, { c: n(), s: 1 }])} = 0`,
      ])()}$`,
    );
  }
  return {
    pytannia: 'Котре з рівнянь однорідне?',
    vidpovid: tak,
    varianty: r.peremishaty([tak, ...ni]),
    pidkazka: 'Порахуй у кожному доданку, скільки разом множників — синусів і косинусів. В однорідному рівнянні ця кількість всюди однакова, а справа стоїть нуль.',
    rozviazok: `У рівнянні ${tak} всі доданки одного степеня, а справа нуль. В інших степені різні або є число без синуса й косинуса.`,
  };
}

/** Є доданок із sin²x — ділити можна; немає — загубляться корені cos x = 0. */
function chyHublytsia(r: Vypadok): TrenZavdannia {
  const tak = r.shans();
  // Коли доданок із sin²x є, рівняння справді має корені (tg x = t₁ або t₂); коли немає, коефіцієнти взаємно прості.
  let [a, b, c] = [0, r.chyslo(1, 6), r.krim(-6, 6, [0])];
  if (tak) while (nsd(b, c) > 1) c = r.krim(-6, 6, [0]);
  else [a, b, c] = trychlen(...r.vybir(PARY));
  const tex = texSuma([{ c: a, s: 2 }, { c: b, s: 1, k: 1 }, { c, k: 2 }]);
  return {
    pytannia: `У рівнянні $${tex} = 0$ обидві частини поділили на $\\cos^2 x$. Чи загубилися при цьому корені?`,
    vidpovid: tak ? 'так' : 'ні',
    varianty: ['так', 'ні'],
    pidkazka: 'Підстав cos x = 0 у рівняння. Чи може воно тоді бути правильним? Пам\'ятай: якщо косинус дорівнює 0, то синус дорівнює 1 або −1.',
    rozviazok: tak
      ? `Кожен доданок містить $\\cos x$, тож коли $\\cos x = 0$, рівність правильна. Це корені $x = ${PIVK.tex}$, і після ділення вони зникли. Треба винести $\\cos x$ за дужки.`
      : `Якби $\\cos x = 0$, то $\\sin^2 x = 1$, і ліва частина дорівнювала б $${a}$, а не нулю. Отже, серед коренів таких кутів немає, і ділити можна.`,
  };
}

/** Число праворуч: 3sin²x + sin x cos x = 2 → sin²x + sin x cos x − 2cos²x = 0. */
function chysloSprava(r: Vypadok): TrenZavdannia {
  for (;;) {
    const [a, b, c, e] = [r.chyslo(2, 9), r.krim(-6, 6, [0]), r.krim(-5, 6, [0]), r.chyslo(1, 6)];
    const [s, k] = [a - e, c - e];
    if (s <= 0 || !k || Math.abs(k) === Math.abs(c)) continue;
    const zliva = texSuma([{ c: a, s: 2 }, { c: b, s: 1, k: 1 }, { c, k: 2 }]);
    const pochatok = texSuma([{ c: s, s: 2 }, { c: b, s: 1, k: 1 }]);
    return {
      pytannia: `Рівняння $${zliva} = ${e}$ зроби однорідним: ${e === 1 ? 'одиницю' : `число ${e}`} заміни через $\\sin^2 x + \\cos^2 x$ і перенеси все вліво. Яке число у віконці?`,
      vyraz: `$${pochatok} ${k < 0 ? '-' : '+'} \\square\\cos^2 x = 0$`,
      vidpovid: Math.abs(k),
      nevidome: VIKNO,
      pidkazka: 'Одиниця — це сума квадратів синуса й косинуса. Скільки косинусів у квадраті було зліва і скільки їх треба відняти?',
      rozviazok: `$${e} = ${texSuma([{ c: e, s: 2 }, { c: e, k: 2 }])}$. Косинусів у квадраті лишається $${c} - ${e} = ${k}$, тож рівняння $${texSuma([{ c: s, s: 2 }, { c: b, s: 1, k: 1 }, { c: k, k: 2 }])} = 0$.`,
    };
  }
}

const PARY: [Rac, Rac][] = [
  [[1, 1], [2, 1]], [[1, 1], [3, 1]], [[1, 1], [-2, 1]], [[1, 1], [-3, 1]], [[1, 1], [4, 1]], [[1, 1], [-4, 1]], [[1, 1], [3, 2]], [[1, 1], [-1, 2]], [[1, 1], [5, 1]],
  [[1, 1], [-3, 2]], [[-1, 1], [-1, 2]], [[-1, 1], [-1, 3]], [[-1, 1], [-2, 3]], [[-1, 1], [-1, 4]],
];
/** Найменший додатний корінь рівняння другого степеня: табличний тангенс дає менший кут. */
function druhyiStepin(r: Vypadok): TrenZavdannia {
  const [t1, t2] = r.vybir(PARY);
  const v = odnoridne2(t1, t2, r.shans(0.3) ? r.chyslo(1, 3) : 0);
  const [k, inshyi] = [t1[0] > 0 ? 45 : 135, texR(t2)];
  if (v.persha !== t1) throw new Error('druhyiStepin: менший кут не табличний');
  return {
    pytannia: `Знайди найменший додатний корінь рівняння $${v.tex}$. Відповідь — у градусах.`,
    vidpovid: k,
    odynytsi: '°',
    pidkazka: `${v.pislia === `${v.tex}` ? '' : "Спершу зроби рівняння однорідним: число праворуч запиши через суму квадратів. "}Поділи на cos² x: вийде квадратне рівняння для тангенса. Один із коренів — табличний.`,
    rozviazok: `${v.kroky} Тангенс ${t1[0] > 0 ? '$1$ має кут $45°$' : '$-1$ має кут $135°$'}, а тангенс $${inshyi}$ — ${t2[0] > 0 ? 'більший гострий' : 'більший тупий'} кут. Найменший додатний корінь $${k}°$.`,
  };
}

// ——— Рівень 3 ———

/** Рівняння, всі корені якого табличні: для найменшого кореня, суми й кількості. */
function skladne(r: Vypadok): Rivniannia {
  const vyd = r.chyslo(1, 5);
  if (vyd <= 2) {
    for (;;) {
      const [f, [t1, t2]] = [fSC(r), r.shans(0.7) ? odyn(r) : dva(r)];
      const vyhliad: Vyhliad = (t1[1] * t2[1]) % 2 ? 'kvadrat' : r.vybir(['kvadrat', 'podviinyi']);
      const v = kvadratne(f, t1, t2, vyhliad);
      // Без вільного члена рівняння розкладали б на множники.
      if (v.trychlen[2] && v.trychlen[0] + v.trychlen[2]) return v;
    }
  }
  if (vyd === 3) return podviinyiZMnozhnykom(fSC(r), r.vybir(ZVYCHAINI), r.shans());
  if (vyd === 4) {
    const [a, b, f] = r.vybir<[number, number, SC]>([[3, 1, 'sin'], [3, 1, 'cos'], [5, 1, 'sin'], [5, 1, 'cos'], [5, 3, 'cos'], [5, 3, 'sin'], [4, 2, 'sin'], [4, 2, 'cos'], [7, 5, 'cos'], [6, 2, 'cos'], [6, 2, 'sin']]);
    return sumaNul(f, a, b, r.shans(0.6));
  }
  // Групування: 2 sin x cos x + √3·sin x …
  const g = fSC(r);
  const [p, q]: NP[] = [{ f: g, a: r.vybir(ZNACH_SC.filter((x) => x.n === 1 && x.d === 1 && x.z)) }, { f: INSHA[g], a: r.vybir(ZVYCHAINI) }];
  const kq = { c: q.a.d, r: 1 };
  const [zp, zq] = [-p.a.z, -q.a.z];
  // (g + zp)(2f + zq·√n) = 2fg + zq√n·g + 2zp·f + zp·zq·√n
  const od = (f: SC): { s?: number; k?: number } => (f === 'sin' ? { s: 1 } : { k: 1 });
  const dod = [{ c: kq.c, s: 1, k: 1 }, { c: kq.c * zp, ...od(q.f) }, { c: zq, r: q.a.n, ...od(g) }, { c: zp * zq, r: q.a.n }];
  const v = dobutokNul(p, q);
  return {
    ...v,
    tex: `${texSuma(dod)} = 0`,
    kroky: `Групуємо по два доданки: $${v.tex}$. ${v.kroky}`,
  };
}

function naimenshyi(r: Vypadok): TrenZavdannia {
  for (;;) {
    const v = skladne(r);
    const [k] = koreniRazom(v.np, 0.01, 400);
    if (!Number.isInteger(k)) continue;
    return {
      pytannia: `Знайди найменший додатний корінь рівняння $${v.tex}$. Відповідь — у градусах.`,
      vidpovid: k,
      odynytsi: '°',
      pidkazka: 'Зведи до найпростіших рівнянь: через одну функцію або через добуток, що дорівнює нулю. Потім випиши додатні корені кожного й обери найменший.',
      rozviazok: `${v.kroky} Корені в градусах: ${v.np.map(seriiHrad).join('; ')}. Найменший додатний: $${k}°$.`,
    };
  }
}

function sumaKoreniv(r: Vypadok): TrenZavdannia {
  for (;;) {
    const v = skladne(r);
    const kk = koreniRazom(v.np);
    if (kk.length < 2 || kk.length > 4 || kk.some((x) => !Number.isInteger(x))) continue;
    const suma = kk.reduce((x, y) => x + y, 0);
    return {
      pytannia: `Знайди суму всіх коренів рівняння $${v.tex}$, для яких $0° \\le x < 360°$. Відповідь — у градусах.`,
      vidpovid: suma,
      odynytsi: '°',
      pidkazka: 'Зведи до найпростіших рівнянь і познач усі точки на колі. Однакову точку рахуй один раз.',
      rozviazok: `${v.kroky} На одному оберті: ${hr(kk)}. Сума $${kk.map((x) => `${x}°`).join(' + ')} = ${suma}°$.`,
    };
  }
}

/** Повний розв'язок: чотири записи. */
function povnyiZapys(r: Vypadok): TrenZavdannia {
  const f = fSC(r);
  let v: Rivniannia & { trychlen: number[] };
  let a: NP;
  for (;;) {
    const [t1, t2] = odyn(r);
    v = kvadratne(f, t1, t2, (t1[1] * t2[1]) % 2 ? 'kvadrat' : r.vybir<Vyhliad>(['kvadrat', 'podviinyi']));
    a = v.np[0];
    if (v.trychlen[0] + v.trychlen[2]) break;
  }
  const prav = zapysNP(a);
  const g = ark(f, a.a);
  const h = Math.abs(g) % 180 || 60; // для записів із ±: 0 і π там не пишуть
  const khybni: Zapys[] = [odnaSeriia(g, 360), odnaSeriia(g, 180), odnaSeriia(-g, 360), plusMinus(h, 180), plusMinus(180 - h, 360), zChereduvanniam(-g || 30), zapysRozv(INSHA[f], a.a), odnaSeriia(g + 90, 180), odnaSeriia(180 - g, 360)];
  return {
    pytannia: `Розв'яжи рівняння $${v.tex}$. Обери всі його розв'язки.`,
    ...kotryiZapys(r, prav, khybni),
    pidkazka: `Лиши в рівнянні тільки ${NAZVA[f]} і познач його буквою t. Один із коренів квадратного рівняння не підійде.`,
    rozviazok: `${v.kroky} Отже, $x = ${prav.tex}$.`,
  };
}

/** Дальність c·sin 2x і висота (c/2)·sin²x кидка під кутом x: коли дальність у k разів більша за висоту, tg x = 4/k. */
function kydok(r: Vypadok): TrenZavdannia {
  // c = v² : g, де g = 10 м/с²: швидкості 10, 20, 30 і 14,1 м/с.
  const c = r.vybir([10, 20, 40, 90]);
  // Без k = 2: тоді tg x = 2, те саме число, що й в умові.
  const k = r.vybir([1, 3, 4, 5, 6, 8, 10, 12, 16]);
  const d = drib([4, k]);
  const hto = r.vybir([
    { t: "М'яч кинули під кутом $x$ до землі", l: 'Він пролетить', h: 'підніметься на' },
    { t: 'Зі шланга під кутом $x$ до землі б\'є струмінь води', l: 'Він долетить на', h: 'підніметься на' },
    { t: 'Дельфін вистрибує з води під кутом $x$ до поверхні', l: 'Він пролетить', h: 'підніметься на' },
  ]);
  const cc = hto.t.startsWith('Дельфін') ? 10 : c;
  const slovo = k === 1 ? 'дорівнює висоті' : `у ${skilky(k, 'раз', 'рази', 'разів')} більша за висоту`;
  // c·2 sin x cos x = k·(c/2)·sin²x
  const [zl, zp] = [2 * cc, (k * cc) / 2];
  return {
    pytannia: `${hto.t}. ${hto.l} $${cc}\\sin 2x$ м і ${hto.h} $${cc / 2}\\sin^2 x$ м. Чому дорівнює $\\tg x$, якщо дальність ${slovo}?${d.vidpovid[0].includes('/') ? ` ${naprykl(d)}` : ''}`,
    ...d,
    nevidome: '$\\tg x$',
    pidkazka: `Склади рівняння: дальність = ${k === 1 ? 'висота' : `${k} · висота`}. Синус подвійного кута розпиши, перенеси все вліво й винеси sin x за дужки.`,
    rozviazok:
      `$${cc}\\sin 2x = ${k === 1 ? '' : `${k} \\cdot `}${cc / 2}\\sin^2 x$, тобто $${zl}\\sin x\\cos x = ${zp}\\sin^2 x$. Виносимо $\\sin x$: або $\\sin x = 0$ (тоді й дальність, і висота дорівнюють нулю), ` +
      `або $${zl}\\cos x = ${zp}\\sin x$. Друге рівняння однорідне: $\\tg x = \\frac{${zl}}{${zp}} = ${d.pokaz.slice(1, -1)}$.`,
  };
}

/** Ящик на похилій дошці: a·sin x = b·cos x → tg x = b/a → sin x → висота краю. */
function doshka(r: Vypadok): TrenZavdannia {
  const [b, a, c] = r.vybir([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
  const m = r.vybir(c === 5 ? [30, 40, 50, 60, 80] : c === 13 ? [10, 15, 20, 25] : c === 17 ? [10, 15, 20] : [8, 10, 12]);
  const [L, h] = [c * m, b * m];
  const shcho = r.vybir(['Ящик', 'Валізу', 'Коробку']);
  const pochatok = shcho === 'Ящик' ? 'Ящик стоїть на дошці' : `${shcho} поставили на дошку`;
  return {
    pytannia: `${pochatok} завдовжки $${L}$ см, і один край дошки повільно піднімають. Рух униз почнеться, коли кут $x$ між дошкою і підлогою задовольнить рівняння $${a}\\sin x = ${b}\\cos x$. На якій висоті тоді верхній край дошки?`,
    vidpovid: h,
    odynytsi: 'см',
    pidkazka: 'Знайди tg x. Уяви прямокутний трикутник із такими катетами: чому дорівнює синус його кута? Висота — це довжина дошки, помножена на sin x.',
    rozviazok: `Ділимо на $\\cos x$: $\\tg x = \\frac{${b}}{${a}}$. Трикутник із катетами $${b}$ і $${a}$ має гіпотенузу $\\sqrt{${b}^2 + ${a}^2} = ${c}$, тож $\\sin x = \\frac{${b}}{${c}}$. Висота $${L} \\cdot \\frac{${b}}{${c}} = ${h}$ см.`,
  };
}

/** sin²x = 1/4 або tg²x = 3: коренів удвічі більше. */
function kvadratDorivniuie(r: Vypadok): TrenZavdannia {
  const f = fSC(r);
  const a = r.vybir(ZVYCHAINI.filter((x) => x.z > 0));
  const np: NP[] = [{ f, a }, { f, a: { ...a, z: -1 } }];
  const [n, d] = a.n === 1 ? [1, 4] : a.n === 2 ? [1, 2] : [3, 4];
  const m = r.vybir([1, 2, 4].filter((x) => x % d === 0 || x === 1));
  const kk = koreniRazom(np);
  const suma = r.shans(0.4);
  const F = TEXF[f];
  return {
    pytannia: `${suma ? 'Знайди суму всіх' : 'Скільки'} коренів ${suma ? 'рівняння' : 'має рівняння'} $${m === 1 ? '' : m}${F}^2 x = ${m === 1 ? `\\frac{${n}}{${d}}` : (m * n) / d}$, ${suma ? 'для яких' : 'якщо'} $0° \\le x < 360°$${suma ? '. Відповідь — у градусах.' : '?'}`,
    vidpovid: suma ? kk.reduce((x, y) => x + y, 0) : kk.length,
    odynytsi: suma ? '°' : undefined,
    pidkazka: `Квадрат додатного числа і квадрат від'ємного однакові. Скільки значень ${ROD[f]} підходить?`,
    rozviazok: `$${F}^2 x = \\frac{${n}}{${d}}$, тож $${F} x = ${texZ(a)}$ або $${F} x = ${texZ({ ...a, z: -1 })}$. На одному оберті: ${hr(kk)}. ${suma ? `Сума $${kk.map((x) => `${x}°`).join(' + ')} = ${kk.reduce((x, y) => x + y, 0)}°$` : 'Коренів $4$'}.`,
  };
}

// Коефіцієнти в однорідному рівнянні першого степеня мають справді давати табличний тангенс.
if (NE_NUL_T.some((a) => Math.abs(Math.tan((ark('tg', a) * Math.PI) / 180) - chysloZ(a)) > 1e-9)) throw new Error('таблиця тангенсів');

export default {
  rivni: ['перший крок', 'пастки й загублені корені', "розв'яжи до кінця"],
  zavdannia(r, riven) {
    if (riven === 1) return r.vybir([yakeT, yakeT, zaminaFunktsii, rozpad, odnoridneKut, odnoridneKut, odnoridneTg, yakyiSposib])(r);
    if (riven === 2) return r.vybir([zahubleni, skilkyKoreniv, zaTochkamy, kotreOdnoridne, chyHublytsia, chysloSprava, druhyiStepin, kvadratDorivniuie])(r);
    return r.vybir([naimenshyi, naimenshyi, sumaKoreniv, povnyiZapys, povnyiZapys, kydok, doshka])(r);
  },
} satisfies Henerator;
