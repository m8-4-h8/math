// Перевірка вписаної відповіді: спільна для тренажерів і <Zavdannia>.
//
// Порівнюємо без урахування пробілів, великих літер і розділових знаків. Якщо у правильній відповіді
// є числа, достатньо ввести ті самі числа: «36 км» і «36» — обидві правильні. Числа порівнюємо як
// числа: «3,50», «3.5» і «3,5» однакові, «007» — це 7.
//
// Типових помилок зараховувати не можна: «3,05» — це не «3,5», «0,4» — не «−0,4», «0,7» — не «0,(7)»,
// «3,5» — не «3/5», «a + 6» — не «a − 6». За цим стежить `npm test`.
//
// Кнопку з варіантом порівнюй із відповіддю точно, а не цією функцією: у «поділити на 3» і «відняти 3»
// числа однакові, і тут вони зійшли б за одну відповідь.

// «9 (ост. 2)» → ['9', 'ост', '2']; «3 200 005» → ['3200005']; «0,1(6)» → ['0.1(6)'].
// Кома буває і десятковою («3,5» → ['3.5']), і роздільником («0,1,2» → ['0', '1', '2']).
function slova(tekst: string, desiatkova: boolean) {
  const t = tekst
    .toLowerCase()
    .replace(/’|ʼ/g, "'")
    .replace(/(\d)\s+(?=\d{3}(?!\d))/g, '$1')
    .replace(/(\d[.,]\d*)\s*\(\s*(\d+)\s*\)?/g, '$1($2)') // «0, (7)» — дріб із періодом 0,(7), а не два числа
    .replace(/(мм|см|дм|км|м)\s*[23²³]/g, '$1'); // «см2» і «см²» — це одиниця, а не число 2
  // Мінус перед числом (не між числами, як у «10-15») — частина числа: «−2» і «2» різні відповіді.
  const chyslo = desiatkova
    ? /(?:(?<![\d\p{L}])[-−–])?\d+(?:[.,]\d*\(\d+\)|[.,]\d+)?|[\p{L}']+/gu
    : /(?:(?<![\d\p{L}])[-−–])?\d+(?:[.,]\d*\(\d+\)|\.\d+)?|[\p{L}']+/gu;
  return (t.match(chyslo) || []).map((s) => {
    const z = s.replace(',', '.').replace(/^[−–]/, '-');
    // Коли кома — роздільник, нулів не прибираємо, бо «1,05» і «1,5» стали б однаковими: «1» і «5».
    return desiatkova && /^-?\d/.test(z) ? kanonichne(z) : z;
  });
}

// «-03.50» → «-3.5», «-0» → «0».
function kanonichne(z: string) {
  let [cile, drob = ''] = z.replace(/^-/, '').split('.');
  cile = cile.replace(/^0+(?=\d)/, '');
  drob = drob.replace(/0+$/, '');
  const ch = drob ? `${cile}.${drob}` : cile;
  return z.startsWith('-') && /[1-9]/.test(ch) ? '-' + ch : ch;
}

const chysla = (s: string[]) => s.filter((x) => /^-?\d/.test(x)).join(' ');

// Вираз або назва, а не число з одиницею: «21x», «15 − 6x», «4π − 8», «AB», «XIV». Тут важливі й літери, і знаки між доданками.
const yeVyrazom = (t: string) =>
  /\d\s*[a-z]|^[a-z]+$/i.test(t) || (/[a-zπ√]/i.test(t) && /[\d\p{L})]\s*[+−–-]\s*[\d\p{L}(√]/u.test(t));

// «15 − 6 · х» → «15-6x»: без пробілів і знака множення, а літери латинські, навіть якщо розкладка була українська.
const LATYNKOIU: Record<string, string> = { а: 'a', в: 'b', е: 'e', і: 'i', к: 'k', м: 'm', н: 'h', о: 'o', р: 'p', с: 'c', т: 't', у: 'y', х: 'x' };
const vyraz = (t: string) =>
  t
    .toLowerCase()
    .replace(/[\s.,;!]+$/, '')
    .replace(/корінь(\s+(з|із)(?=\s))?|sqrt/g, '√')
    .replace(/пі|pi|п/g, 'π')
    .replace(/[−–]/g, '-')
    .replace(/[\s·⋅×*]/g, '')
    .replace(/√\((\d+)\)/g, '√$1')
    .replace(/[а-яі]/g, (b) => LATYNKOIU[b] ?? b);

export function pravylno(vvid: string, vidpovidi: string[]) {
  // Відповідь без букв і цифр (знаки «>», «<», «=») порівнюємо як є.
  if (vidpovidi.some((pr) => pr.trim() === vvid.trim())) return true;
  return vidpovidi.some((pr) => {
    if (yeVyrazom(pr)) return vyraz(vvid) === vyraz(pr);
    // Дріб вписують через риску: «3,5» — це вже інше число.
    if (/\d\s*\/\s*\d/.test(pr) && /\d\s*[.,]\s*\d/.test(vvid) && !/[/:\\|÷]/.test(vvid)) return false;
    // Роздільником кома може бути лише там, де чисел кілька: «1, 3». У «3,5» вона десяткова, навіть якщо
    // клавіатура телефона сама поставила після неї пробіл: «3, 5».
    const kilka = chysla(slova(pr, true)).includes(' ');
    const v0 = kilka ? vvid : vvid.replace(/(\d)\s*([.,])\s*(?=\d)/g, '$1$2');
    return (kilka ? [true, false] : [true]).some((desiatkova) => {
      const v = slova(v0, desiatkova);
      const p = slova(pr, desiatkova);
      if (!v.length) return false;
      if (v.join(' ') === p.join(' ')) return true;
      // У відповіді є числа — одиниці виміру й слова на кшталт «ост.» можна не писати.
      return chysla(p) !== '' && chysla(v) === chysla(p);
    });
  });
}
