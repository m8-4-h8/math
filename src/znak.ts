// Знак теми — поле `znak` у шапці сторінки, записане в TeX: `znak: '\frac{3}{4}'`. Клаптик зошита, на якому він стоїть,
// завжди однаковий, тож розмір букв залежить від того, скільки місця займає запис. Рахуємо приблизно, у частках розміру
// шрифту (em): точної ширини під час збирання сайту не знає ніхто, а запас по краях є.

const SHYROKI: Record<string, number> = {
  '+': 0.78, '-': 0.78, '=': 0.78, '<': 0.78, '>': 0.78, '%': 0.83, '?': 0.47,
  '(': 0.39, ')': 0.39, '[': 0.28, ']': 0.28, ',': 0.28, '.': 0.28, ':': 0.28, ';': 0.28,
  A: 0.75, B: 0.76, C: 0.71, D: 0.83, F: 0.68, K: 0.85, M: 0.97, N: 0.8, P: 0.68, R: 0.76, S: 0.66, T: 0.67, V: 0.67, m: 0.88,
  '\\cdot': 0.28, '\\vdots': 0.28, '\\parallel': 0.5, '\\uparrow': 0.5, '\\downarrow': 0.5, '\\circ': 0.45, '\\lvert': 0.28, '\\rvert': 0.28,
  '\\to': 1, '\\leftarrow': 1, '\\Rightarrow': 1, '\\nearrow': 1, '\\searrow': 1, '\\circlearrowleft': 1, '\\bigcirc': 1, '\\frown': 1,
  '\\triangle': 0.89, '\\checkmark': 0.83, '\\pm': 0.78, '\\times': 0.78, '\\approx': 0.78, '\\equiv': 0.78, '\\ne': 0.78, '\\sim': 0.78,
  '\\perp': 0.78, '\\square': 0.78, '\\angle': 0.72, '\\in': 0.67, '\\cap': 0.67, '\\lozenge': 0.67, '\\vdash': 0.61,
  '\\sin': 1.4, '\\cos': 1.5, '\\arcsin': 2.7, '\\ldots': 1.2, '\\,': 0.17, '\\;': 0.28, '\\!': -0.17,
};
const BUKVA = 0.53;

/** Приблизна ширина запису в em. */
export function shyrynaZnaka(tex: string): number {
  const chastyny = tex.match(/\\[a-zA-Z]+|\\.|[^\\]/g) ?? [];
  let i = 0;
  /** Одна літера чи команда або група в дужках. */
  const hrupa = (): string => {
    if (chastyny[i] !== '{') return chastyny[i++] ?? '';
    let hlybyna = 0;
    const pochatok = i;
    do {
      if (chastyny[i] === '{') hlybyna++;
      if (chastyny[i] === '}') hlybyna--;
    } while (++i < chastyny.length && hlybyna);
    return chastyny.slice(pochatok + 1, i - 1).join('');
  };
  let shyryna = 0;
  while (i < chastyny.length) {
    const c = chastyny[i];
    if (c === '{') shyryna += shyrynaZnaka(hrupa());
    else if (c === '^' || c === '_') (i++, (shyryna += 0.7 * shyrynaZnaka(hrupa())));
    else if (c === '\\frac') (i++, (shyryna += 0.24 + 0.7 * Math.max(shyrynaZnaka(hrupa()), shyrynaZnaka(hrupa()))));
    else if (c === '\\sqrt') {
      i++;
      if (chastyny[i] === '[') i = chastyny.indexOf(']', i) + 1;
      shyryna += 0.85 + shyrynaZnaka(hrupa());
    } else if (c === '\\rule') (i++, (shyryna += parseFloat(hrupa())), hrupa());
    else if (c === '\\raisebox') (i++, hrupa(), (shyryna += shyrynaZnaka(hrupa().replaceAll('$', ''))));
    else if (c === '\\begin') {
      const [zmist] = tex.match(/\\begin\{cases\}.*\\end\{cases\}/)!;
      shyryna += 0.9 + Math.max(...zmist.slice(13, -11).split('\\\\').map(shyrynaZnaka));
      while (chastyny[i] !== '\\end') i++;
      (i++, hrupa());
    } else if (c === '\\text' || c === '\\mathrm' || c === '\\operatorname') (i++, (shyryna += [...hrupa()].reduce((s, b) => s + (b === b.toUpperCase() ? 0.76 : 0.56), 0)));
    else if (c === '\\vec' || c === '\\overline' || c === '\\cancel' || c === '\\mathbb') i++;
    else (i++, (shyryna += SHYROKI[c] ?? (c === ' ' ? 0 : BUKVA)));
  }
  return shyryna;
}

/** Розмір букв знака в частках сторони клаптика. Дроби й системи обмежує висота, решту — ширина. */
export const rozmirZnaka = (tex: string) =>
  Math.min(tex.includes('cases') ? 0.27 : tex.includes('\\frac') ? 0.5 : 0.56, 0.76 / shyrynaZnaka(tex));
