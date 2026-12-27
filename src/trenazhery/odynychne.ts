// Малюнки одиничного кола (10 клас, тригонометрія): поворот точки A(1; 0) на будь-який кут — спіраль зі стрілкою показує
// напрям і повні оберти; координати точки кольорами (синя — cos α, помаранчева — sin α); дзеркальна точка для −α; точка на
// клітинках, з яких читаємо координати; радіуси нитки, намотані на обід (радіани); головні кути у градусах і радіанах; знаки
// по чвертях; дві точки кола з тим самим синусом чи косинусом; той самий трикутник у трьох розмірах (1 + tg²α = 1/cos²α);
// формули зведення: трикутник кута 180° ± α — дзеркальний, а кута 90° ± α — «лежить на боці», тож катети міняються.
// Беруть і компоненти (OdynychneKolo, NytkaNaKoli, KoloKutiv, ZnakyChvertei, DviTochkyKola, TryTrykutnyky, ZvedenniaNaKoli),
// і тренажери.
// Файл не є генератором: генератори лежать у `<N>-klas/`.
import { skilky } from './dopomoha.ts';
import { chvert, naKoli, nazvaKuta, RYMSKI, tekstPi, zvesty, type Fn, type KutZvedennia } from './tochni.ts';

const W = 344;
const CX = W / 2;
const RAD = Math.PI / 180;
const r1 = (v: number) => String(Math.round(v * 10) / 10);
const HALO = 'stroke="var(--ill-paper)" stroke-width="4" paint-order="stroke" stroke-linejoin="round"';

type Yakir = 'start' | 'middle' | 'end';
const napys = (x: number, y: number, t: string, o: { kolir?: string; yakir?: Yakir; rozmir?: number; zhyrnyi?: boolean; kursyv?: boolean } = {}) =>
  `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${o.yakir ?? 'middle'}" font-size="${o.rozmir ?? 13}"${o.zhyrnyi === false ? '' : ' font-weight="600"'}${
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

/** Число для підпису: −0,8. Корінь округлюємо до сотих. */
const zap = (v: number) => String(Math.round(v * 100) / 100 || 0).replace('.', ',').replace('-', '−');

/**
 * Дві точки кола з однаковим синусом (пряма y = v) або косинусом (пряма x = v). Друга координата в них протилежна, тож за
 * одним числом не вгадаєш, котра з двох: потрібна чверть. При v = ±1 точка одна.
 */
export function dviTochky(f: 'sin' | 'cos', v: number, opys: string): string {
  const d = Math.sqrt(Math.max(0, 1 - v * v));
  const zSynusa = f === 'sin';
  let s = osi(CY, H);
  s += napys(W - 8, CY - 10, 'x', { zhyrnyi: false, kursyv: true, rozmir: 14 }) + napys(CX + 13, 18, 'y', { zhyrnyi: false, kursyv: true, rozmir: 14 });
  s += `<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="var(--ill-line)" stroke-width="2"/>`;
  const [px, py] = [CX + v * R, CY - v * R];
  s += zSynusa ? liniia(18, py, W - 18, py, 'var(--ill-2)', 2, '7 5') : liniia(px, px > CX + 4 && px < CX + 22 ? 23 : 14, px, H - 8, 'var(--ill-1)', 2, '7 5'); // при 0,1 — нижче від назви осі y
  const tochky: [number, number, string][] = zSynusa ? [[d, v, 'var(--ill-4)'], [-d, v, 'var(--ill-3)']] : [[v, d, 'var(--ill-4)'], [v, -d, 'var(--ill-3)']];
  if (!d) tochky.pop();
  for (const [x, y] of tochky) s += liniia(CX, CY, CX + x * R, CY - y * R, 'var(--ill-ink)', 2);
  // Катети: сині — уздовж осі x (косинус), помаранчеві — вздовж осі y (синус).
  for (const [x, y] of tochky) {
    const [bx, by] = [CX + x * R, CY - y * R];
    if (Math.abs(x) > 0.02) s += liniia(CX, CY, bx, CY, 'var(--ill-1)', 5);
    if (Math.abs(y) > 0.02) s += liniia(bx, CY, bx, by, 'var(--ill-2)', 4);
  }
  const muted = { kolir: 'var(--ill-muted)', rozmir: 12, zhyrnyi: false };
  const livoO = zSynusa || v >= 0;
  // Коли точки близько до осі y, місце під O займають числа.
  if (!zSynusa || !d || d >= 0.5) s += napys(CX + (livoO ? -6 : 6), v >= 0 || !zSynusa ? CY + 16 : CY - 7, 'O', { ...muted, yakir: livoO ? 'end' : 'start' });
  if (d) {
    if (zSynusa) {
      // Числа під віссю x, коли точки вгорі, і над нею, коли внизу.
      const yT = v >= 0 ? CY + 19 : CY - 10;
      for (const z of [1, -1]) s += napys(CX + (z * d * R) / 2 + (d < 0.5 ? z * 11 : 0), yT, zap(z * d), { kolir: 'var(--ill-1)', rozmir: 15 });
    } else {
      const zboku = v >= 0 ? 1 : -1;
      for (const z of [1, -1]) s += napys(px + zboku * 9, CY - (z * Math.max(d * R, 30)) / 2 + 5, zap(z * d), { kolir: 'var(--ill-2)', rozmir: 15, yakir: zboku > 0 ? 'start' : 'end' });
    }
  }
  if (v) {
    // Відоме число: для синуса — над прямою біля осі y (біля верху чи низу кола — праворуч, там вільно), для косинуса — під віссю x.
    const zboku = v > 0 ? 1 : -1;
    if (zSynusa) s += Math.abs(v) < 0.75 ? napys(CX + 8, py - 8 * zboku + (v > 0 ? 0 : 11), zap(v), { kolir: 'var(--ill-2)', rozmir: 15, yakir: 'start' }) : napys(W - 20, py + (v > 0 ? -8 : 19), zap(v), { kolir: 'var(--ill-2)', rozmir: 15, yakir: 'end' });
    else if (Math.abs(v) > 0.35) s += napys(CX + (v * R) / 2 + 4 * zboku, CY + 19, zap(v), { kolir: 'var(--ill-1)', rozmir: 15 });
    else s += napys(px + zboku * 9, CY + 19, zap(v), { kolir: 'var(--ill-1)', rozmir: 15, yakir: v > 0 ? 'start' : 'end' });
  }
  s += kruzhok(CX, CY, 3.5, 'var(--ill-ink)');
  for (const [x, y, kolir] of tochky) {
    s += kruzhok(CX + x * R, CY - y * R, 6.5, kolir);
    const chv = x && y ? RYMSKI[chvert(Math.round(Math.atan2(y, x) / RAD))] : '';
    if (!chv) continue;
    // Близько до осі номер чверті стоїть збоку від пунктирної прямої: на ній він закривав би пунктир, а вгорі — ще й назву осі.
    const zboku = v > 0 ? 1 : -1;
    if (Math.abs(v) > 0.55) s += napys(CX + x * (R + 19), CY - y * (R + 19) + 6, chv, { kolir, rozmir: 16 });
    else if (zSynusa) s += napys(CX + x * R + Math.sign(x) * 20, py + (v > 0 ? -8 : 20), chv, { kolir, rozmir: 16 });
    else s += napys(px + zboku * 10, CY - y * R + (y > 0 ? -6 : 18), chv, { kolir, rozmir: 16, yakir: v > 0 ? 'start' : 'end' });
  }
  return svg(H, opys, s);
}

/** Обчислення до малюнка `dviTochky`: квадрат другої функції і її значення в обох точках. */
export function opysDvokh(f: 'sin' | 'cos', v: number) {
  const g = f === 'sin' ? 'cos' : 'sin';
  const kv = Math.round((1 - v * v) * 100) / 100;
  const k = Math.sqrt(kv);
  const tochno = Math.abs(k * 100 - Math.round(k * 100)) < 1e-9;
  const kvadrat = `${g}²α = 1 − ${v < 0 ? `(${zap(v)})` : zap(v)}² = ${zap(kv)}`;
  if (!kv) return { kvadrat, persha: `Точка одна: ${g} α = 0`, druha: '' };
  const zn = (z: number) => `${g} α = ${z < 0 ? '−' : ''}${tochno ? zap(k) : `√${zap(kv)} ≈ ${z < 0 ? '−' : ''}${zap(k)}`}`;
  // У яких чвертях лежать точки: перша — та, де друга координата додатна.
  const chv = f === 'sin' ? (v > 0 ? [1, 2] : [4, 3]) : v > 0 ? [1, 4] : [2, 3];
  const de = v ? chv.map((c) => `${RYMSKI[c]} чверть`) : f === 'sin' ? ['Праворуч', 'Ліворуч'] : ['Угорі', 'Внизу'];
  return { kvadrat, persha: `${de[0]}: ${zn(1)}`, druha: `${de[1]}: ${zn(-1)}` };
}

/** Знаменник під рискою для підпису: «1» над «cos²α». Повертає напис шириною w із центром у x. */
function dribNapys(x: number, y: number, chys: string, zn: string, o: { rozmir?: number; kolir?: string } = {}) {
  const rozmir = o.rozmir ?? 14;
  const kolir = o.kolir ?? 'var(--ill-ink)';
  const w = Math.max(chys.length, zn.length) * rozmir * 0.56 + 4;
  return napys(x, y - 5, chys, { rozmir, kolir }) + liniia(x - w / 2, y, x + w / 2, y, kolir, 1.4) + napys(x, y + rozmir + 1, zn, { rozmir, kolir });
}

/** Той самий прямокутний трикутник у трьох розмірах: гіпотенуза 1; поділений на cos α; поділений на sin α. Поруч — теорема Піфагора для кожного. */
export function tryTrykutnyky(kut = 36): string {
  const [c, z] = [Math.cos(kut * RAD), Math.sin(kut * RAD)];
  const u = Math.min(118, (162 * z) / c);
  const RIADKY = [
    { m: 1, nyz: 'cos α', bik: 'sin α', hip: '1', shcho: 'гіпотенуза 1' },
    { m: 1 / c, nyz: '1', bik: 'tg α', hip: ['1', 'cos α'], shcho: 'поділили на cos α' },
    { m: 1 / z, nyz: 'ctg α', bik: '1', hip: ['1', 'sin α'], shcho: 'поділили на sin α' },
  ];
  const kol = { nyz: 'var(--ill-1)', bik: 'var(--ill-2)' };
  let y = 18;
  let s = '';
  RIADKY.forEach((t, i) => {
    const [w, h] = [c * t.m * u, z * t.m * u];
    const x0 = 16;
    const niz = y + h;
    s += `<path d="M ${x0} ${r1(niz)} H ${r1(x0 + w)} V ${r1(y)} Z" fill="var(--ill-4)" opacity="0.1"/>`;
    s += `<path d="M ${r1(x0 + w - 10)} ${r1(niz)} v -10 h 10" fill="none" stroke="var(--ill-muted)" stroke-width="1.4"/>`;
    s += liniia(x0, niz, x0 + w, y, 'var(--ill-ink)', 2.2) + liniia(x0, niz, x0 + w, niz, kol.nyz, 4) + liniia(x0 + w, niz, x0 + w, y, kol.bik, 4);
    const [ax, ay] = [x0 + 27 * Math.cos(kut * RAD), niz - 27 * Math.sin(kut * RAD)];
    s += `<path d="M ${x0 + 27} ${r1(niz)} A 27 27 0 0 0 ${r1(ax)} ${r1(ay)}" fill="none" stroke="var(--ill-4)" stroke-width="2"/>`;
    s += napys(x0 + 38 * Math.cos((kut / 2) * RAD), niz - 38 * Math.sin((kut / 2) * RAD) + 5, 'α', { kolir: 'var(--ill-4)', rozmir: 14 });
    s += napys(x0 + w / 2 + 6, niz + 18, t.nyz, { kolir: kol.nyz, rozmir: 14 });
    s += napys(x0 + w + 7, niz - h / 2 + 5, t.bik, { kolir: kol.bik, rozmir: 14, yakir: 'start' });
    const [hx, hy] = [x0 + w / 2, niz - h / 2];
    if (typeof t.hip === 'string') s += napys(hx - 9, hy - 7, t.hip, { rozmir: 15 });
    else s += dribNapys(hx - 26, hy - 20, t.hip[0], t.hip[1], { rozmir: 13 });
    // Праворуч — що зробили і яка вийшла рівність.
    const [tx, ty] = [206, niz - h / 2 + (i ? 4 : 0)];
    s += napys(tx, ty - 14, t.shcho, { zhyrnyi: false, rozmir: 13, kolir: 'var(--ill-muted)', yakir: 'start' });
    if (!i) s += napys(tx, ty + 9, 'sin²α + cos²α = 1', { rozmir: 14, yakir: 'start' });
    else {
      const livo = i === 1 ? '1 + tg²α =' : '1 + ctg²α =';
      s += napys(tx, ty + 14, livo, { rozmir: 14, yakir: 'start' });
      s += dribNapys(tx + livo.length * 7.4 + 21, ty + 9, '1', i === 1 ? 'cos²α' : 'sin²α');
    }
    y = niz + 46;
  });
  return svg(y - 16, 'Три подібні прямокутні трикутники з кутом α. Гіпотенуза 1, катети cos α і sin α. Поділили на cos α: катети 1 і tg α, гіпотенуза 1/cos α. Поділили на sin α: катети ctg α і 1, гіпотенуза 1/sin α', s);
}

/**
 * Кут α (гострий, блідий трикутник) і кут 90° · k ± α з такою самою точкою. Кольори — довжини: синій катет — cos α, помаранчевий —
 * sin α. Від горизонтальної осі трикутник дзеркальний, і синій катет лишається вздовж осі x. Від вертикальної — «лежить на боці»:
 * уздовж осі x тепер помаранчевий, тож косинус нового кута — це ± sin α.
 */
export function zvedenniaNaKoli(k: KutZvedennia, a: number, opys: string): string {
  const kut = k.vid + k.znak * a;
  const vertykalna = k.vid % 180 !== 0;
  let s = osi(CY, H);
  s += napys(W - 8, CY - 10, 'x', { zhyrnyi: false, kursyv: true, rozmir: 14 }) + napys(CX + 13, 18, 'y', { zhyrnyi: false, kursyv: true, rozmir: 14 });
  s += `<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="var(--ill-line)" stroke-width="2"/>`;
  const trykutnyk = (g: number, blidyi: boolean) => {
    const [bx, by] = tochka(CY, g, R);
    const syniiPoX = blidyi || !vertykalna;
    const [kx, ky] = syniiPoX ? ['var(--ill-1)', 'var(--ill-2)'] : ['var(--ill-2)', 'var(--ill-1)'];
    return (
      `<g${blidyi ? ' opacity="0.45"' : ''}>` +
      `<path d="M ${CX} ${CY} H ${r1(bx)} V ${r1(by)} Z" fill="${blidyi ? 'var(--ill-muted)' : 'var(--ill-4)'}" opacity="${blidyi ? 0.14 : 0.16}"/>` +
      liniia(CX, CY, bx, by, 'var(--ill-ink)', 2) +
      liniia(CX, CY, bx, CY, kx, blidyi ? 4 : 6) +
      liniia(bx, CY, bx, by, ky, blidyi ? 4 : 6) +
      '</g>'
    );
  };
  s += trykutnyk(a, true) + trykutnyk(kut, false);
  // Дуга α: у блідого трикутника — від осі x, у нового — від тієї півосі, від якої відкладаємо α.
  const duha = (g1: number, g2: number, r: number, kolir: string) => {
    const [x1, y1] = tochka(CY, g1, r);
    const [x2, y2] = tochka(CY, g2, r);
    return `<path d="M ${r1(x1)} ${r1(y1)} A ${r} ${r} 0 0 ${g2 > g1 ? 0 : 1} ${r1(x2)} ${r1(y2)}" fill="none" stroke="${kolir}" stroke-width="2.2"/>`;
  };
  // Літера α — за дугою, а в широкому куті біля горизонтальної осі — перед нею, бо далі вже катет.
  const shyrokyi = a > 55;
  s += duha(0, a, 30, 'var(--ill-muted)');
  // Поряд із 90° − α блідий кут лежить під новим трикутником: досить літери біля точки.
  if (k.vid !== 90 || k.znak > 0) s += napys(...(shyrokyi ? tochka(CY + 5, a / 2 + 8, 19) : tochka(CY + 5, a / 2, 44)), 'α', { kolir: 'var(--ill-muted)' });
  s += duha(k.vid, kut, 36, 'var(--ill-4)');
  // У 90° − 75° посередині дуги стоїть катет блідого трикутника: літеру зсуваємо до осі y.
  const vidKateta = k.vid === 90 && k.znak < 0 && a > 72 ? 12 : 0;
  s += napys(...(shyrokyi && !vertykalna ? tochka(CY + 5, k.vid + k.znak * (a / 2 + 8), 21) : tochka(CY + 5, k.vid + (k.znak * a) / 2 + vidKateta, 50)), 'α', { kolir: 'var(--ill-4)' });
  s += kruzhok(CX, CY, 3.5, 'var(--ill-ink)');
  const [ax, ay] = tochka(CY, a, R);
  const [bx, by] = tochka(CY, kut, R);
  s += `<g opacity="0.55">${kruzhok(ax, ay, 5, 'var(--ill-ink)')}</g>` + kruzhok(bx, by, 6.5, 'var(--ill-4)');
  if (kut !== a) s += napys(...tochka(CY + 5, a, R + 16), 'α', { kolir: 'var(--ill-muted)' });
  // Назва нового кута — назовні від точки.
  const zboku = bx >= CX ? 1 : -1;
  const [nx, ny] = tochka(CY + 5, kut, R + 12);
  const nazva = nazvaKuta(k);
  const x = zboku > 0 ? Math.min(nx, W - 6 - nazva.length * 7.6) : Math.max(nx, 6 + nazva.length * 7.6);
  s += napys(x, by > CY ? Math.max(ny, by + 16) : Math.min(ny, by - 8), nazva, { kolir: 'var(--ill-4)', rozmir: 14, yakir: zboku > 0 ? 'start' : 'end' });
  return svg(H, opys, s);
}

/** Голова коня анфас, приблизно 40 × 60, із серединою в точці (x, y). */
function holovaKonia(x: number, y: number): string {
  const mast = 'var(--dt-derevo)';
  const temna = 'color-mix(in srgb, var(--dt-derevo), #000 68%)';
  const svitla = 'color-mix(in srgb, var(--dt-derevo), #fff 60%)';
  const oboje = (f: (b: number) => string) => f(-1) + f(1);
  const vukha = oboje((b) => `<path d="M ${b * 6} -20 L ${b * 14} -34 Q ${b * 19} -24 ${b * 15} -14 z" fill="${mast}"/>`);
  const holova = `<path d="M -17 -14 Q -16 -25 0 -25 Q 16 -25 17 -14 Q 17 2 11 14 L 11 22 Q 10 31 0 31 Q -10 31 -11 22 L -11 14 Q -17 2 -17 -14 z" fill="${mast}"/>`;
  const chubchyk = `<path d="M -7 -27 Q 0 -33 7 -27 Q 6 -14 1 -6 Q -5 -14 -7 -27 z" fill="${temna}"/>`;
  const morda = `<path d="M -11 17 Q 0 11 11 17 L 11 22 Q 10 31 0 31 Q -10 31 -11 22 z" fill="${svitla}"/>`;
  const ochiINizdri = oboje((b) => kruzhok(b * 10.5, -6, 2.6, temna) + kruzhok(b * 4.5, 23, 1.7, temna));
  return `<g transform="translate(${x} ${y})">${vukha}${holova}${chubchyk}${morda}${ochiINizdri}</g>`;
}

/** Підказка до формул зведення: кінь киває вздовж вертикальної осі («так» — назва змінюється) і хитає головою вздовж горизонтальної («ні»). */
export function kyvok(): string {
  const cy = 118;
  const strilka = (x: number, y: number, kudy: string, kolir: string) => `<path d="M ${x} ${y} ${kudy} z" fill="${kolir}"/>`;
  const [tak, ni] = ['var(--ill-4)', 'var(--ill-1)'];
  let s = `<circle cx="${CX}" cy="${cy}" r="84" fill="none" stroke="var(--ill-grid)" stroke-width="2"/>`;
  s += liniia(CX, 36, CX, 84, tak, 4) + liniia(CX, 152, CX, 200, tak, 4) + strilka(CX, 26, 'l -7 13 h 14', tak) + strilka(CX, 210, 'l -7 -13 h 14', tak);
  s += liniia(90, cy, 138, cy, ni, 4) + liniia(206, cy, 254, cy, ni, 4) + strilka(80, cy, 'l 13 -7 v 14', ni) + strilka(264, cy, 'l -13 -7 v 14', ni);
  s += holovaKonia(CX, cy);
  s += napys(CX, 18, '90°', { rozmir: 15 }) + napys(CX, 230, '270°', { rozmir: 15 }) + napys(72, cy + 5, '180°', { rozmir: 15, yakir: 'end' }) + napys(272, cy + 5, '360°', { rozmir: 15, yakir: 'start' });
  s += napys(CX + 14, 50, '«Так»:', { kolir: tak, rozmir: 15, yakir: 'start' }) + napys(CX + 14, 68, 'назва змінюється', { kolir: tak, rozmir: 13, yakir: 'start' });
  s += napys(6, cy + 34, '«Ні»:', { kolir: ni, rozmir: 15, yakir: 'start' }) + napys(6, cy + 52, 'назва та сама', { kolir: ni, rozmir: 13, yakir: 'start' });
  return svg(240, 'Кінь киває головою вздовж вертикальної осі, де 90° і 270°: «так», назва функції змінюється. Уздовж горизонтальної осі, де 180° і 360°, хитає головою: «ні», назва та сама', s);
}

/** Слова під малюнком zvedenniaNaKoli: чверть, який катет ліг уздовж кожної осі й у який бік він дивиться, і самі формули. */
export function opysZvedennia(k: KutZvedennia, a: number) {
  const { chvert: q } = zvesty('sin', k);
  const zapys = (f: Fn) => {
    const z = zvesty(f, k);
    return `${f}(${nazvaKuta(k)}) = ${z.znak > 0 ? '' : '−'}${z.f} α`;
  };
  const kolir = (f: Fn) => (zvesty(f, k).f === 'cos' ? 'синій' : 'помаранчевий');
  return {
    kuty: `α = ${a}°, ${nazvaKuta(k)} = ${k.vid + k.znak * a}°`,
    kosynus: `${RYMSKI[q]} чверть. Уздовж осі x — ${kolir('cos')} катет, ${q === 1 || q === 4 ? 'праворуч' : 'ліворуч'}:`,
    cos: zapys('cos'),
    synus: `Уздовж осі y — ${kolir('sin')} катет, ${q <= 2 ? 'угору' : 'вниз'}:`,
    sin: zapys('sin'),
    tg: zapys('tg'),
    ctg: zapys('ctg'),
  };
}
