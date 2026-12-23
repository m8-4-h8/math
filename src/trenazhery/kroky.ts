// Однакові кроки множення від 1 до числа a (10 клас, § 3–5): «за чотири однакові кроки дійшли від 1 до 81 — кожен крок
// множить на 3», тобто корінь четвертого степеня з 81. Над дугами — множник (або «?»), знизу можна згрупувати кроки в
// більші: два кроки по «· 8» замість шести по «· 2» — корінь з кореня; два з трьох кроків — степінь з показником 2/3.
// Спільне для компонента KrokyMnozhennia і тренажерів (поле `malunok`). Що ховати, вирішує той, хто викликає.
// Файл не є генератором: генератори лежать у `<N>-klas/`.

export interface KrokyOpts {
  /** Числа у вузлах; порожній рядок — порожня клітинка. */
  vuzly: string[];
  /** Підпис над кожною дугою: «· 3», «· ?». */
  kroky: string[];
  /** Великі кроки знизу: від вузла до вузла. */
  hrupy?: { vid: number; do_: number; pidpys: string }[];
  /** Виділені вузли (помаранчеві). */
  vydil?: number[];
  /** aria-label: не має видавати відповідь. */
  opys: string;
}

const r1 = (n: number) => n.toFixed(1);

export function krokySvg({ vuzly, kroky, hrupy = [], vydil = [], opys }: KrokyOpts) {
  const N = vuzly.length;
  const W = 340;
  const shyr = N <= 5 ? 48 : N <= 6 ? 42 : 36;
  const pitch = (W - 8 - shyr) / (N - 1);
  const X = (i: number) => 4 + shyr / 2 + i * pitch;
  const [verkh, vys] = [44, 32];
  const nyz = verkh + vys;
  const H = nyz + (hrupy.length ? 46 : 6);
  let s = '';
  kroky.forEach((p, i) => {
    const [a, b] = [X(i) + 5, X(i + 1) - 5];
    s += `<path d="M ${r1(a)} ${verkh - 3} Q ${r1((a + b) / 2)} ${verkh - 32} ${r1(b)} ${verkh - 4}" fill="none" stroke="var(--ill-1)" stroke-width="2"/>`;
    s += `<path d="M ${r1(b)} ${verkh - 2} l -7.5 -4 l 6 -5 z" fill="var(--ill-1)"/>`;
    s += `<text x="${r1((a + b) / 2)}" y="${verkh - 23}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ill-1)">${p}</text>`;
  });
  vuzly.forEach((v, i) => {
    const y = vydil.includes(i);
    s += `<rect x="${r1(X(i) - shyr / 2)}" y="${verkh}" width="${shyr}" height="${vys}" rx="8" fill="${y ? 'var(--ill-2)' : 'var(--ill-1)'}" fill-opacity="${y ? 0.24 : 0.12}" stroke="${y ? 'var(--ill-2)' : 'var(--ill-1)'}" stroke-width="1.6"/>`;
    if (v) s += `<text x="${r1(X(i))}" y="${verkh + vys / 2 + 5}" text-anchor="middle" font-size="${v.length > 4 ? 12 : 15}" font-weight="700" fill="var(--ill-ink)">${v}</text>`;
  });
  for (const { vid, do_, pidpys } of hrupy) {
    const [a, b] = [X(vid) + 5, X(do_) - 5];
    s += `<path d="M ${r1(a)} ${nyz + 3} Q ${r1((a + b) / 2)} ${nyz + 34} ${r1(b)} ${nyz + 4}" fill="none" stroke="var(--ill-2)" stroke-width="2.4"/>`;
    s += `<path d="M ${r1(b)} ${nyz + 2} l -8 3 l 6 6 z" fill="var(--ill-2)"/>`;
    s += `<text x="${r1((a + b) / 2)}" y="${nyz + 36}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ill-2)">${pidpys}</text>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${opys}">${s}</svg>`;
}
