// Формули в пошуку. KaTeX кожну формулу пише тричі: картинкою з HTML-шматочків (.katex-html),
// MathML для читачів екрана і ще раз TeX-кодом в <annotation>. Pagefind індексує все підряд, і в
// результатах пошуку виходить каша на кшталт «3,653{,}653,65», а дріб 2/5 перетворюється на «25».
// Тому всі три частини ховаємо від пошуку (data-pagefind-ignore), а поруч кладемо невидимий
// рядок простим текстом, зібраний з MathML: «3,65», «2/5», «5²». Читачі екрана його не бачать
// (display: none), вони, як і раніше, читають MathML. Заодно розділовий знак після формули «прив'язуємо» до неї.
const tekst = (vuzol) => {
  if (vuzol.type === 'text') return vuzol.value;
  if (vuzol.type !== 'element' || vuzol.tagName === 'annotation') return '';
  const dity = (vuzol.children ?? []).filter((d) => d.type === 'element');
  if (vuzol.tagName === 'mfrac' && dity.length === 2) return `${tekst(dity[0])}/${tekst(dity[1])}`;
  if (vuzol.tagName === 'msup' && dity.length === 2) {
    const stepin = tekst(dity[1]);
    const male = { 2: '²', 3: '³' }[stepin];
    return `${tekst(dity[0])}${male ?? `^${stepin}`}`;
  }
  return (vuzol.children ?? []).map(tekst).join('');
};

const maKlas = (vuzol, klas) => vuzol.type === 'element' && (vuzol.properties?.className ?? []).includes(klas);

// Довгий перелік чисел («4, 8, 3, 7, …») KaTeX не переносить: рядок у нього рветься лише після «=», «+» і подібних знаків,
// тож на телефоні перелік вилазить за екран. Блок .katex-base, де п'ять і більше ком (чи крапок з комою), ділимо на шматки
// після кожної. Пари й координати (одна-дві коми) лишаються цілими.
const podilytyPerelik = (html) => {
  html.children = html.children.flatMap((baza) => {
    if (!maKlas(baza, 'katex-base') || baza.children.filter((d) => maKlas(d, 'mpunct')).length < 5) return [baza];
    const [rozpirka, ...reshta] = baza.children; // перша дитина задає висоту рядка — вона потрібна кожному шматку
    const shmatky = [[]];
    for (const d of reshta) {
      // Кома і пробіл після неї лишаються разом; наступне число починає новий шматок.
      if (!maKlas(d, 'mspace') && shmatky.at(-1).some((x) => maKlas(x, 'mpunct'))) shmatky.push([]);
      shmatky.at(-1).push(d);
    }
    return shmatky.map((dity) => ({ ...baza, children: [structuredClone(rozpirka), ...dity] }));
  });
};

export default function rehypePoshukFormul() {
  const obiity = (vuzol) => {
    if (maKlas(vuzol, 'katex')) {
      const mathml = vuzol.children.find((d) => maKlas(d, 'katex-mathml'));
      for (const d of vuzol.children) if (d.type === 'element') d.properties.dataPagefindIgnore = '';
      vuzol.children.filter((d) => maKlas(d, 'katex-html')).forEach(podilytyPerelik);
      if (mathml) {
        vuzol.children.push({
          type: 'element',
          tagName: 'span',
          properties: { style: 'display:none' },
          children: [{ type: 'text', value: tekst(mathml).replace(/\s+/g, ' ').trim() }],
        });
      }
      return;
    }
    vuzol.children?.forEach((d, i, dity) => {
      obiity(d);
      // Кома чи крапка одразу після формули не переходить сама на новий рядок, а лапка чи дужка перед формулою не
      // лишається сама в кінці рядка: формула KaTeX — окремий блок, і браузер може розірвати рядок біля нього.
      // Невидимий «з'єднувач слів» (U+2060) забороняє розрив.
      if (!maKlas(d, 'katex')) return;
      const [poperednii, nastupnyi] = [dity[i - 1], dity[i + 1]];
      if (nastupnyi?.type === 'text' && /^[,.;:!?)»]/.test(nastupnyi.value)) nastupnyi.value = '\u2060' + nastupnyi.value;
      if (poperednii?.type === 'text' && /[(«]$/.test(poperednii.value)) poperednii.value += '\u2060';
    });
  };
  return (derevo) => obiity(derevo);
}
