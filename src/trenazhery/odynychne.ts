// Малюнки одиничного кола (10 клас, тригонометрія): поворот точки A(1; 0) на будь-який кут — спіраль зі стрілкою показує
// напрям і повні оберти; координати точки кольорами (синя — cos α, помаранчева — sin α); дзеркальна точка для −α; точка на
// клітинках, з яких читаємо координати; радіуси нитки, намотані на обід (радіани); головні кути у градусах і радіанах; знаки
// по чвертях. Беруть і компоненти (OdynychneKolo, NytkaNaKoli, KoloKutiv, ZnakyChvertei), і тренажери.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { skilky } from './dopomoha.ts';
import { chvert, naKoli, RYMSKI, tekstPi, type Fn } from './tochni.ts';

const W = 344;
const CX = W / 2;
const RAD = Math.PI / 180;
const r1 = (v: number) => String(Math.round(v * 10) / 10);
const HALO = 'stroke="var(--ill-paper)" stroke-width="4" paint-order="stroke" stroke-linejoin="round"';

type Yakir = 'start' | 'middle' | 'end';
const napys = (x: number, y: number, t: string, o: { kolir?: string; yakir?: Yakir; rozmir?: number; zhyrnyi?: boolean; kursyv?: boolean } = {}) =>
  `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${o.yakir ?? 'middle'}" font-size="${o.rozmir ?? 13}"${o.zhyrnyi === false ? '' : ' font-weight="700"'}${
    o.kursyv ? ' font-style="italic"' : ''
  } fill="${o.kolir ?? 'var(--ill-ink)'}" ${HALO}>${t}</text>`;
const liniia = (x1: number, y1: number, x2: number, y2: number, kolir: string, tovshch: number, dash = '') =>
  `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${kolir}" stroke-width="${tovshch}" stroke-linecap="round"${dash && ` stroke-dasharray="${dash}"`}/>`;
const kruzhok = (x: number, y: number, r: number, kolir: string) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${kolir}"/>`;
const svg = (h: number, opys: string, vmist: string, w = W) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${opys}">${vmist}</svg>`;

/** Точка на відстані r від центра під кутом g (градуси, проти годинникової стрілки). */
const tochka = (cy: number, g: number, r: number): [number, number] => [CX + r * Math.cos(g * RAD), cy - r * Math.sin(g * RAD)];

function osi(cy: number, h: number) {
  return (
    liniia(12, cy, W - 14, cy, 'var(--ill-ink)', 1.5) +
    `<path d="M ${W - 6} ${cy} l -9 -4.5 v 9 z" fill="var(--ill-ink)"/>` +
    liniia(CX, h - 8, CX, 16, 'var(--ill-ink)', 1.5) +
    `<path d="M ${CX} 8 l -4.5 9 h 9 z" fill="var(--ill-ink)"/>`
  );
}

/** Спіраль від променя OA до кута kut: кожен повний оберт — трохи далі від центра, на кінці стрілка. */
function spiral(cy: number, kut: number, kolir: string, r0: number, krok: number) {
  if (Math.abs(kut) < 5) return '';
  const r = (g: number) => r0 + (krok * Math.abs(g)) / 360;
  const n = Math.max(2, Math.ceil(Math.abs(kut) / 6));
  const t = Array.from({ length: n + 1 }, (_, i) => tochka(cy, (kut * i) / n, r((kut * i) / n)));
  const z = Math.sign(kut);
  const rk = r(kut);
  const [x, y] = tochka(cy, kut, rk);
  // Стрілка дивиться вздовж дуги, трохи назад: інакше на малому радіусі вона стирчить назовні.
  const napriam = (kut + z * (90 - 4.5 / rk / RAD)) * RAD;
  const [dx, dy] = [Math.cos(napriam), -Math.sin(napriam)];
  const [bx, by] = [x - dx * 10, y - dy * 10];
  return (
    `<polyline points="${t.map((p) => p.map(r1).join(',')).join(' ')}" fill="none" stroke="${kolir}" stroke-width="2.2"/>` +
    `<path d="M ${r1(x)} ${r1(y)} L ${r1(bx - dy * 4.8)} ${r1(by + dx * 4.8)} L ${r1(bx + dy * 4.8)} ${r1(by - dx * 4.8)} Z" fill="${kolir}"/>`
  );
}

export interface OpysKola {
  /** Кут повороту в градусах: будь-який знак і скільки завгодно обертів. */
  kut: number;
  /** Кольорові відрізки координат з підписами cos α і sin α. */
  koordynaty?: boolean;
  /** Підпис кута біля спіралі: «α», «210°». */
  nazva?: string;
  /** Друга точка — для кута −α. */
  dzerkalo?: boolean;
  /** Номери чвертей. */
  chverti?: boolean;
  /** Опис для програми читання з екрана; у завданні він не має підказувати відповідь. */
  opys: string;
}

const R = 112;
const CY = 146;
const H = 292;

/** Одиничне коло з поворотом на kut. */
export function odynychneKolo(o: OpysKola): string {
  const { kut } = o;
  const [bx, by] = tochka(CY, kut, R);
  const cos = Math.cos(kut * RAD);
  const sin = Math.sin(kut * RAD);
  // Поділки й літеру O ставимо з протилежного від точки боку: там вільно.
  const niz = sin >= -1e-9 ? 1 : -1;
  const livo = cos >= -1e-9 ? -1 : 1;
  const bik: Yakir = livo < 0 ? 'end' : 'start';
  const yPid = (v: number) => (v > 0 ? CY + 16 : CY - 7);
  // Без кольорових відрізків біля центра вільно, тож дуга повороту більша.
  const [r0, krok] = o.koordynaty ? [22, 10] : [44, 14];
  const vidstup = r0 + (krok * Math.abs(kut)) / 360;
  let s = osi(CY, H);
  s += napys(W - 8, CY - 10, 'x', { zhyrnyi: false, kursyv: true, rozmir: 14 }) + napys(CX - 12 * livo, 18, 'y', { zhyrnyi: false, kursyv: true, rozmir: 14 });
  s += `<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="var(--ill-line)" stroke-width="2"/>`;
  if (o.chverti)
    s += [45, 135, 225, 315].map((g, i) => napys(...tochka(CY + 6, g, R * 1.36), RYMSKI[i + 1], { kolir: 'var(--ill-muted)', rozmir: 18 })).join('');
  const muted = { kolir: 'var(--ill-muted)', rozmir: 12, zhyrnyi: false };
  // У дзеркальному малюнку підписи «sin α» і «sin(−α)» займають обидва боки осі: коли точка близько до неї, число там не вміщається.
  const zainiato = o.dzerkalo && Math.abs(sin) > 0.02 && Math.abs(sin) < 0.46 ? Math.sign(cos) : 0;
  if (zainiato !== 1) s += napys(CX + R + 6, yPid(niz), '1', { ...muted, yakir: 'start' });
  if (zainiato !== -1) s += napys(CX - R - 5, yPid(niz), '−1', { ...muted, yakir: 'end' });
  s += napys(CX + 6 * livo, CY - R - 6, '1', { ...muted, yakir: bik }) + napys(CX + 6 * livo, CY + R + 15, '−1', { ...muted, yakir: bik });
  s += napys(CX + 6 * livo, niz > 0 ? CY + 15 : CY - 6, 'O', { ...muted, yakir: bik });
  s += spiral(CY, kut, 'var(--ill-4)', r0, krok);
  if (o.dzerkalo) s += spiral(CY, -kut, 'var(--ill-3)', r0 + 8, krok);
  s += liniia(CX, CY, bx, by, 'var(--ill-ink)', 2);
  if (o.dzerkalo) s += liniia(CX, CY, bx, 2 * CY - by, 'var(--ill-ink)', 2);
  if (o.koordynaty) {
    if (Math.abs(cos) > 0.02) {
      const d = Math.abs(cos) * R;
      const seredyna = d > vidstup + 44 ? (vidstup + d) / 2 : Math.max(d / 2, 22);
      s += liniia(CX, CY, bx, CY, 'var(--ill-1)', 5);
      if (!o.dzerkalo) s += napys(CX + Math.sign(cos) * seredyna, yPid(niz) + (niz > 0 ? 1 : -1), 'cos α', { kolir: 'var(--ill-1)' });
    }
    const zboku = cos >= -1e-9 ? 1 : -1;
    const vertykal = (z: number, kolir: string, t: string) =>
      Math.abs(sin) < 0.02
        ? ''
        : liniia(bx, CY - z * sin * R, bx, CY, kolir, 4) +
          napys(bx + zboku * 8, CY - z * Math.sign(sin) * Math.max((Math.abs(sin) * R) / 2, 15) + 4, t, { kolir, yakir: zboku > 0 ? 'start' : 'end' });
    s += vertykal(1, 'var(--ill-2)', 'sin α');
    if (o.dzerkalo) s += vertykal(-1, 'var(--ill-3)', 'sin(−α)');
  }
  if (o.nazva && Math.abs(kut) >= 20) {
    const pol = Math.abs(kut) > 360 ? Math.sign(kut) * 60 : kut / 2;
    // Біля 75° літера лягла б на відрізок синуса, тож відсуваємо її за нього.
    const pidpys = (g: number, vid: number, t: string, kolir: string) => {
      const [x, y] = tochka(CY + 5, g, vid);
      const shyr = t.length * 4;
      const naVidrizku = o.koordynaty && Math.sin(pol * RAD) * sin > 0 && Math.abs(x - bx) < shyr + 5;
      return napys(naVidrizku ? bx + Math.sign(cos) * (shyr + 6) : x, y, t, { kolir });
    };
    s += pidpys(pol, vidstup + 14, o.nazva, 'var(--ill-4)');
    if (o.dzerkalo) s += pidpys(-pol, vidstup + 24, `−${o.nazva}`, 'var(--ill-3)');
  }
  const naA = Math.abs(sin) < 0.02 && cos > 0;
  s += kruzhok(CX + R, CY, 3.5, 'var(--ill-ink)');
  // Точка B близько до A: праворуч уже стоїть «sin α», тож A підписуємо зліва, з іншого боку осі.
  const tisno = Boolean(o.koordynaty) && cos > 0 && Math.abs(sin) < 0.46;
  if (!naA && !tisno) s += napys(CX + R + 7, niz > 0 ? CY - 7 : CY + 17, 'A', { yakir: 'start' });
  else if (!naA && !o.dzerkalo) s += napys(CX + R - 5, niz > 0 ? CY + 17 : CY - 8, 'A', { yakir: 'end' });
  if (o.dzerkalo) {
    s += kruzhok(bx, 2 * CY - by, 5.5, 'var(--ill-3)');
    if (Math.abs(cos) < 0.02) s += napys(CX + 9, 2 * CY - by + (sin > 0 ? -8 : 17), 'B₁', { rozmir: 14, yakir: 'start' });
    else if (Math.abs(sin) > 0.1) s += napys(...tochka(CY + 5, -kut, R + 15), 'B₁', { rozmir: 14 });
  }
  s += kruzhok(bx, by, 5.5, 'var(--ill-4)');
  if (naA) s += napys(CX + R + 7, CY - 8, 'B', { rozmir: 14, yakir: 'start' });
  else if (Math.abs(cos) < 0.02) s += napys(CX + 9, by + (sin > 0 ? 17 : -8), 'B', { rozmir: 14, yakir: 'start' });
  else if (Math.abs(sin) < 0.02) s += napys(bx - 8, CY - 8, 'B', { rozmir: 14, yakir: 'end' });
  else s += napys(...tochka(CY + 5, kut, R + 15), 'B', { rozmir: 14 });
  return svg(H, o.opys, s);
}

/** Значення функції кута (кратного 15°) для підпису: «= 0,5», «≈ −0,87», «не існує». */
export function znachennia(f: Fn, kut: number) {
  const [y, x] = [Math.sin(kut * RAD), Math.cos(kut * RAD)];
  const [ch, zn] = f === 'sin' ? [y, 1] : f === 'cos' ? [x, 1] : f === 'tg' ? [y, x] : [x, y];
  if (Math.abs(zn) < 1e-9) return 'не існує';
  const v = ch / zn;
  const z = Math.round(v * 100) / 100 || 0;
  return `${Math.abs(v - z) < 1e-9 ? '=' : '≈'} ${String(z).replace('.', ',').replace('-', '−')}`;
}

/** Словами, куди й скільки повернули: «750° = 2 · 360° + 30°, тож точка та сама, що й для 30°». */
export function opysPovorotu(kut: number) {
  const k = naKoli(kut);
  const chv = chvert(kut);
  if (!kut) return 'Повороту ще немає: точка B збігається з A.';
  if (kut >= 720 && !k) return `${kut / 360} повні оберти: точка B знову збігається з A.`;
  if (!k) return `Повний оберт ${kut > 0 ? 'проти годинникової стрілки' : 'за годинниковою стрілкою'}: точка B знову збігається з A.`;
  if (kut > 360) return `${kut}° = ${kut > 720 ? '2 · ' : ''}360° + ${k}°, тож точка та сама, що й для ${k}°.`;
  if (kut < 0) return `Поворот за годинниковою стрілкою. Точка та сама, що й для ${k}°.`;
  return `Поворот проти годинникової стрілки. Точка B ${chv ? `у ${RYMSKI[chv]} чверті` : `на осі ${k % 180 ? 'y' : 'x'}`}.`;
}

/** Точка на одиничному колі з клітинками 0,2: координати (±0,6; ±0,8), (±0,8; ±0,6) читаємо з малюнка. */
export function kolZKlitynkamy(x: number, y: number, o: { proiektsii?: boolean } = {}): string {
  const KL = 24;
  const cy = 150;
  let s = '';
  for (let i = -6; i <= 6; i++) {
    s += `<path d="M ${CX + i * KL} ${cy - 6 * KL} V ${cy + 6 * KL} M ${CX - 6 * KL} ${cy + i * KL} H ${CX + 6 * KL}" stroke="var(--ill-grid)" stroke-width="1.4"/>`;
  }
  s += osi(cy, 300);
  s += napys(W - 8, cy - 10, 'x', { zhyrnyi: false, kursyv: true, rozmir: 14 }) + napys(CX + 13, 14, 'y', { zhyrnyi: false, kursyv: true, rozmir: 14 });
  s += `<circle cx="${CX}" cy="${cy}" r="${5 * KL}" fill="none" stroke="var(--ill-line)" stroke-width="2"/>`;
  const muted = { kolir: 'var(--ill-muted)', rozmir: 12, zhyrnyi: false };
  // Числа ставимо з боку, де немає радіуса.
  const yOs = y < 0 ? cy - 7 : cy + 16;
  const [xOs, bik]: [number, Yakir] = x < 0 && y > 0 ? [CX + 6, 'start'] : [CX - 6, 'end'];
  s += napys(CX + KL, yOs, '0,2', muted) + napys(CX + 5 * KL + 5, yOs, '1', { ...muted, yakir: 'start' });
  s += napys(xOs, cy - KL + 4, '0,2', { ...muted, yakir: bik }) + napys(xOs, cy - 5 * KL - 5, '1', { ...muted, yakir: bik });
  s += napys(CX - 6, yOs, 'O', { ...muted, yakir: 'end' });
  const [bx, by] = [CX + x * 5 * KL, cy - y * 5 * KL];
  if (o.proiektsii) s += liniia(bx, by, bx, cy, 'var(--ill-muted)', 1.6, '4 4') + liniia(bx, by, CX, by, 'var(--ill-muted)', 1.6, '4 4');
  s += liniia(CX, cy, bx, by, 'var(--ill-1)', 2.4) + kruzhok(bx, by, 5.5, 'var(--ill-4)');
  if (!y) s += napys(bx + 8 * x, by - 8, 'B', { rozmir: 14, yakir: x > 0 ? 'start' : 'end' });
  else if (!x) s += napys(bx + 9, by + (y > 0 ? 17 : -8), 'B', { rozmir: 14, yakir: 'start' });
  else s += napys(bx + x * 15, by - y * 15 + 5, 'B', { rozmir: 14 });
  return svg(300, 'Одиничне коло на клітинках, сторона клітинки 0,2. На колі позначено точку B', s);
}

/** Нитка на ободі: намотано x радіусів (від 0 до 6,3). Кожен шматок завдовжки з радіус, кольори чергуються. `bezChysel` — для завдань. */
export function nytkaNaKoli(x: number, bezChysel = false): string {
  const cy = 156;
  const r = 104;
  const vZ = (g: number) => g / RAD; // радіани → градуси
  let s = `<circle cx="${CX}" cy="${cy}" r="${r}" fill="none" stroke="var(--ill-line)" stroke-width="2"/>`;
  const duha = (a: number, b: number, rr: number) => {
    const [x1, y1] = tochka(cy, vZ(a), rr);
    const [x2, y2] = tochka(cy, vZ(b), rr);
    return `M ${r1(x1)} ${r1(y1)} A ${rr} ${rr} 0 ${b - a > Math.PI ? 1 : 0} 0 ${r1(x2)} ${r1(y2)}`;
  };
  const kut = Math.min(x, 2 * Math.PI - 0.001);
  if (x > 0.02) {
    s += `<path d="${duha(0, kut, r)} L ${CX} ${cy} Z" fill="var(--ill-4)" opacity="0.13"/>`;
    s += `<path d="${duha(0, kut, 24)}" fill="none" stroke="var(--ill-4)" stroke-width="2.2"/>`;
  }
  // Де на ободі чверть, половина, три чверті й усе коло.
  const muted = { kolir: 'var(--ill-muted)', rozmir: 13 };
  const podilky = [[90, 'π/2'], [180, 'π'], [270, '3π/2']] as [number, string][];
  for (const [g] of podilky) s += liniia(...tochka(cy, g, r - 5), ...tochka(cy, g, r + 5), 'var(--ill-muted)', 2);
  for (let i = 0; i < x - 0.001; i++) {
    const kinets = Math.min(i + 1, x);
    s += `<path d="${duha(i + (i ? 0.025 : 0), Math.max(kinets, i + 0.03), r + 6)}" fill="none" stroke="var(--ill-${i % 2 ? 2 : 1})" stroke-width="9"/>`;
    if (i + 1 <= x + 0.001 && !bezChysel) s += napys(...tochka(cy + 5, vZ(i + 1), r + 24), String(i + 1), { kolir: `var(--ill-${i % 2 ? 2 : 1})`, rozmir: 15 });
  }
  const [bx, by] = tochka(cy, vZ(x), r);
  s += liniia(CX, cy, bx, by, 'var(--ill-ink)', 2) + liniia(CX, cy, CX + r, cy, 'var(--ill-1)', 5);
  if (!bezChysel) s += podilky.map(([g, t]) => napys(...tochka(cy + 5, g, r - 20), t, muted)).join('') + napys(CX + r - 16, cy + 19, '2π', muted);
  s += napys(CX + r / 2 + 8, cy + 19, 'R', { kolir: 'var(--ill-1)', rozmir: 15 }) + kruzhok(CX, cy, 3.5, 'var(--ill-ink)');
  const m = String(Math.round(x * 100) / 100).replace('.', ',');
  const opys = bezChysel
    ? 'Колесо, на обід якого намотано нитку. Нитку розмічено шматками завдовжки з радіус, кольори чергуються'
    : `Колесо, на обід якого намотано нитку завдовжки ${m} радіуса. Кут між початком і кінцем нитки ${m} радіана`;
  return svg(312, opys, s);
}

/** Довжина нитки в радіусах і кут, який вона спирає: «2,5 радіуса» і «2,5 рад ≈ 143°». */
export function opysNytky(x: number) {
  for (const [n, t] of [[1, 'π'], [2, '2π']] as [number, string][]) {
    if (Math.abs(x - n * Math.PI) < 1e-3) return { nytka: `${t} ≈ ${n === 1 ? '3,14' : '6,28'} радіуса`, kut: `${t} рад = ${n * 180}°` };
  }
  const t = String(x).replace('.', ',');
  const slovo = Number.isInteger(x) ? skilky(x, 'радіус', 'радіуси', 'радіусів') : `${t} радіуса`;
  return { nytka: slovo, kut: x ? `${t} рад ≈ ${Math.round(x / RAD)}°` : '0°' };
}

/** Дріб через риску або звичайний напис: «5π/6» — чисельник над знаменником. */
function pidpysKuta(x: number, y: number, t: string) {
  const [a, b] = t.split('/');
  if (!b) return napys(x, y + 5, a, { rozmir: 14 });
  const w = Math.max(a.length, b.length) * 7 + 2;
  return napys(x, y - 3.5, a, { rozmir: 12.5 }) + liniia(x - w / 2, y, x + w / 2, y, 'var(--ill-ink)', 1.3) + napys(x, y + 12, b, { rozmir: 12.5 });
}

/** Головні кути одного оберту: на колі градуси (всередині) і радіани (зовні). */
export function koloKutiv(): string {
  const cy = 166;
  const r = 118;
  const KUTY = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
  let s = liniia(CX - r - 8, cy, CX + r + 8, cy, 'var(--ill-line)', 1.4) + liniia(CX, cy - r - 8, CX, cy + r + 8, 'var(--ill-line)', 1.4);
  for (const g of KUTY) if (g % 90) s += liniia(CX, cy, ...tochka(cy, g, r), g % 45 ? 'var(--ill-1)' : 'var(--ill-2)', 1.2);
  s += `<circle cx="${CX}" cy="${cy}" r="${r}" fill="none" stroke="var(--ill-ink)" stroke-width="2"/>`;
  for (const g of KUTY) {
    const kolir = g % 90 === 0 ? 'var(--ill-ink)' : g % 45 ? 'var(--ill-1)' : 'var(--ill-2)';
    s += kruzhok(...tochka(cy, g, r), 4.2, kolir);
    s += napys(...tochka(cy + 4, g, r - (g % 180 ? 19 : 22)), `${g}°`, { kolir, rozmir: 11.5 });
    s += pidpysKuta(...tochka(cy, g, r + 26), g ? tekstPi(g) : '0');
  }
  return svg(332, 'Коло з головними кутами в градусах і радіанах: 30° — π/6, 45° — π/4, 60° — π/3, 90° — π/2, 180° — π, 270° — 3π/2', s);
}

/** Три кола зі знаками функцій по чвертях: sin — знак y, cos — знак x, tg і ctg — знак частки. */
export function znakyChvertei(): string {
  const r = 46;
  const cy = 84;
  const ZNAKY: [string, string, number[]][] = [
    ['sin α', 'знак y', [1, 1, -1, -1]],
    ['cos α', 'знак x', [1, -1, -1, 1]],
    ['tg α, ctg α', 'знак y : x', [1, -1, 1, -1]],
  ];
  let s = '';
  ZNAKY.forEach(([nazva, chomu, z], i) => {
    const cx = 58 + i * 114;
    s += napys(cx, 16, nazva, { rozmir: 15 });
    z.forEach((v, j) => {
      const [a, b] = [j * 90 * RAD, (j + 1) * 90 * RAD];
      const t = (g: number, rr: number) => `${r1(cx + rr * Math.cos(g))} ${r1(cy - rr * Math.sin(g))}`;
      const kolir = v > 0 ? 'var(--ill-3)' : 'var(--ill-4)';
      s += `<path d="M ${cx} ${cy} L ${t(a, r)} A ${r} ${r} 0 0 0 ${t(b, r)} Z" fill="${kolir}" opacity="0.2"/>`;
      const g = (a + b) / 2;
      s += napys(cx + r * 0.55 * Math.cos(g), cy - r * 0.55 * Math.sin(g) + 8, v > 0 ? '+' : '−', { kolir, rozmir: 24 });
    });
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--ill-ink)" stroke-width="1.8"/>`;
    s += liniia(cx - r - 7, cy, cx + r + 7, cy, 'var(--ill-ink)', 1.4) + liniia(cx, cy - r - 7, cx, cy + r + 7, 'var(--ill-ink)', 1.4);
    s += napys(cx, cy + r + 27, chomu, { zhyrnyi: false, rozmir: 13 });
  });
  return svg(164, 'Знаки по чвертях. Синус: плюс у першій і другій, мінус у третій і четвертій. Косинус: плюс у першій і четвертій, мінус у другій і третій. Тангенс і котангенс: плюс у першій і третій, мінус у другій і четвертій', s);
}

/** Колесо огляду: вісь O на висоті H, кабінка повернулася з крайньої правої точки A на кут kut у точку B. R і H — підписи. */
export function kolesoOhliadu(o: { kut: number; R: string; H: string; opys: string }): string {
  const cy = 122;
  const r = 92;
  const zemlia = cy + r + 38;
  const k = naKoli(o.kut);
  const [bx, by] = tochka(cy, k, r);
  let s = liniia(24, zemlia, W - 24, zemlia, 'var(--ill-3)', 4);
  s += liniia(CX, cy, CX - 44, zemlia, 'var(--ill-muted)', 3) + liniia(CX, cy, CX + 44, zemlia, 'var(--ill-muted)', 3);
  for (let g = 0; g < 180; g += 30) s += liniia(...tochka(cy, g, r), ...tochka(cy, g + 180, r), 'var(--ill-grid)', 2);
  s += `<circle cx="${CX}" cy="${cy}" r="${r}" fill="none" stroke="var(--ill-line)" stroke-width="3"/>`;
  for (let g = 0; g < 360; g += 30) {
    const [x, y] = tochka(cy, g, r);
    s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="6.5" fill="var(--ill-paper)" stroke="var(--ill-line)" stroke-width="2"/>`;
  }
  // Рівень осі, від якого рахуємо R · sin α.
  s += liniia(34, cy, CX + r + 30, cy, 'var(--ill-muted)', 1.6, '5 5');
  s += liniia(48, cy + 4, 48, zemlia - 4, 'var(--ill-1)', 2.4);
  s += `<path d="M 48 ${cy} l -4.5 9 h 9 z M 48 ${zemlia - 2} l -4.5 -9 h 9 z" fill="var(--ill-1)"/>`;
  s += napys(48, (cy + zemlia) / 2 + 5, o.H, { kolir: 'var(--ill-1)', rozmir: 14 });
  s += spiral(cy, o.kut, 'var(--ill-4)', 24, 9);
  s += liniia(CX, cy, bx, by, 'var(--ill-ink)', 2.4);
  if (Math.abs(by - cy) > 4) s += liniia(bx, by, bx, cy, 'var(--ill-2)', 4);
  // Довжина радіуса — посередині між спіраллю й кабінкою: вище від осі над радіусом, нижче — під ним, щоб не лягти на помаранчевий відрізок.
  const zsuv = k === 90 ? -17 : k === 270 ? 0 : k < 90 || (k > 180 && k < 270) ? 9 : -9;
  const [mx, my] = tochka(cy, k + zsuv, r * 0.68);
  s += napys(mx, my + 4, o.R, { rozmir: 14 });
  s += kruzhok(CX, cy, 4, 'var(--ill-ink)') + napys(CX - 9, cy - 7, 'O', { rozmir: 13, yakir: 'end' });
  s += `<circle cx="${CX + r}" cy="${cy}" r="6.5" fill="var(--ill-ink)"/>` + napys(CX + r + 12, cy + (by < cy ? 18 : -8), 'A', { yakir: 'start', rozmir: 14 });
  s += `<rect x="${r1(bx - 10)}" y="${r1(by - 8)}" width="20" height="16" rx="5" fill="var(--ill-4)"/>` + napys(...tochka(cy + 5, k, r + 21), 'B', { rozmir: 14 });
  return svg(zemlia + 8, o.opys, s);
}
