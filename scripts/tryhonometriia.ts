// Наближена перевірка рівностей із sin, cos, tg, ctg, їхніми арками, π, градусами й коренями, які не добуваються, — для `npm test`
// (раціональні числа й корені на зразок √49 там рахуються точно).
//
// Значок «°» — це множник π/180, тож градуси й радіани порівнюємо напряму: «150° = 5π/6», «sin 750° = sin 30° = 1/2».
// Числа без позначки — радіани: sin 30 ≈ −0,99. Шматки з літерами (α, x, n) пропускаємо.
// «=» має бути рівністю до 10⁻⁹, «≈» — правильним округленням до останнього записаного знака.

const HRAD = Math.PI / 180;
const FUN: Record<string, (x: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tg: (x) => (Math.abs(Math.cos(x)) < 1e-12 ? NaN : Math.tan(x)),
  ctg: (x) => (Math.abs(Math.sin(x)) < 1e-12 ? NaN : Math.cos(x) / Math.sin(x)),
  arcsin: Math.asin, // за межами [−1; 1] — NaN, такий запис не приймаємо
  arccos: Math.acos,
  arctg: Math.atan,
  arcctg: (x) => Math.PI / 2 - Math.atan(x),
};

/** Запис сайту (TeX або звичайний текст) → рядок із чисел, знаків дій, функцій, π і °. */
function sprostyty(t: string) {
  return t
    .replace(/\\left|\\right/g, '')
    .replace(/\{,\}/g, '.')
    .replace(/(\d),(?=\d)/g, '$1.')
    .replace(/(\d)(?:\\ |\\,|\u00a0|\u202f)(?=\d{3}(?!\d))/g, '$1')
    .replace(/\\text\{\s*рад\s*\}| рад(?![а-яіїє])/g, ' ')
    .replace(/\\[dt]frac/g, '\\frac')
    .replace(/(\d+)\\frac\{(\d+)\}\{(\d+)\}/g, '($1+$2/$3)') // мішане число: 3\frac{1}{7}
    .replace(/\\cdot|\\times|[·×⋅]/g, '*')
    .replace(/:/g, '/')
    .replace(/[−–]/g, '-')
    .replace(/²/g, '^{2}')
    .replace(/³/g, '^{3}')
    .replace(/½/g, '(1/2)')
    .replace(/√(\d+)/g, '\\sqrt{$1}')
    .replace(/\\pi(?![a-z])|π/g, 'π')
    .replace(/\\((?:arc)?(?:sin|cos|ctg|tg))(?![a-z])/g, '$1')
    .replace(/\^\\circ/g, '°')
    .replace(/\\[,;! ]|\\quad/g, ' ');
}

const TOKEN = /\s*(\d+(?:\.\d+)?|(?:arc)?(?:sin|cos|ctg|tg)|\\frac|\\sqrt|[π°+\-*/^(){}[\]])/y;

/** Число або null, якщо у виразі є щось, крім чисел, дій, коренів, π, ° і тригонометричних функцій. `pi` — яке π брати: точне чи 3,14. */
export function obchyslytyTryh(vyraz: string, pi = Math.PI): number | null {
  const t = sprostyty(vyraz).trim();
  const tk: string[] = [];
  TOKEN.lastIndex = 0;
  for (let i = 0; i < t.length; i = TOKEN.lastIndex) {
    TOKEN.lastIndex = i;
    const m = TOKEN.exec(t);
    if (!m) return null;
    tk.push(m[1]);
  }
  let i = 0;
  const ye = (...z: string[]) => z.includes(tk[i]);
  const vziaty = (z?: string) => {
    if (z !== undefined && tk[i] !== z) throw new Error(`треба «${z}»`);
    return tk[i++];
  };
  const suma = (): number => {
    let a = dobutok();
    while (ye('+', '-')) a = vziaty() === '+' ? a + dobutok() : a - dobutok();
    return a;
  };
  /** Чи може тут починатися множник без знака дії: «2 sin», «5π», «6√3». */
  const mnozhnykDali = () => i < tk.length && !ye('+', '-', '*', '/', '^', ')', '}', ']', '°');
  const dobutok = (): number => {
    let a = zi_znakom();
    for (;;) {
      if (ye('*')) vziaty(), (a *= zi_znakom());
      else if (ye('/')) vziaty(), (a /= zi_znakom());
      else if (mnozhnykDali()) a *= stepin();
      else return a;
    }
  };
  const zi_znakom = (): number => (ye('-') ? (vziaty(), -zi_znakom()) : stepin());
  const pokaznyk = (): number => {
    if (!ye('{')) return zi_znakom();
    return hrupa('{', '}');
  };
  const hrupa = (a: string, b: string): number => {
    vziaty(a);
    const v = suma();
    vziaty(b);
    return v;
  };
  const stepin = (): number => {
    let a = atom();
    if (ye('^')) vziaty(), (a = a ** pokaznyk());
    while (ye('°')) vziaty(), (a *= HRAD);
    return a;
  };
  const atom = (): number => {
    if (ye('(')) return hrupa('(', ')');
    if (ye('[')) return hrupa('[', ']');
    if (ye('{')) return hrupa('{', '}');
    const z = vziaty();
    if (z === undefined) throw new Error('кінець');
    if (/^\d/.test(z)) return Number(z);
    if (z === 'π') return pi;
    if (z === '\\frac') return hrupa('{', '}') / hrupa('{', '}');
    if (z === '\\sqrt') {
      const n = ye('[') ? hrupa('[', ']') : 2;
      const a = hrupa('{', '}');
      return a < 0 && n % 2 ? -((-a) ** (1 / n)) : a ** (1 / n);
    }
    const f = FUN[z];
    if (!f) throw new Error(`токен ${z}`);
    let st = 1;
    if (ye('^')) vziaty(), (st = pokaznyk());
    // Аргумент без дужок — добуток без знаків дії: «sin 3π», «cos 60°», «tg \frac{\pi}{4}».
    let arh: number;
    if (ye('(')) arh = stepin();
    else {
      arh = stepin();
      while (i < tk.length && (ye('π', '\\frac', '\\sqrt') || /^\d/.test(tk[i]))) arh *= stepin();
    }
    return f(arh) ** st;
  };
  try {
    const v = suma();
    return i === tk.length && Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

/** Скільки знаків після коми в останньому числі: до них і мало округлитися. Для градусів похибка — у градусах. */
function pokhybka(zapys: string): number | null {
  const m = sprostyty(zapys).trim().match(/^-?\d+(?:\.(\d+))?\s*(°|π)?$/);
  return m ? 0.500001 * 10 ** -(m[1]?.length ?? 0) * (m[2] === '°' ? HRAD : m[2] === 'π' ? Math.PI : 1) : null;
}

const ZNAK = /(=|≈|\\approx|<|>|≤|\\le(?![a-z])|≥|\\ge(?![a-z])|≠|\\ne(?![a-z]))/;

/** Рівності й нерівності тексту, у якому є тригонометрія, π, градуси, корені або чверті («1,57 < 3 < 3,14 — II чверть»). */
export function rivnostiTryh(tekst: string): { perevireno: number; pomylky: string[] } {
  const pomylky: string[] = [];
  let perevireno = 0;
  if (!/sin|cos|tg|π|\\pi|°|чверт|√|\\sqrt/.test(tekst)) return { perevireno, pomylky };
  // Формули ріжемо на рядки й окремі рівності, текст — на шматки між словами; літера-змінна лишається і робить шматок непридатним.
  const shmatky = tekst
    .replace(/(?<=\S):(?=\s|$)/g, ' ¦ ') // «Разом 90°: 90° − 72° = 18°» — двокрапка, а не ділення (ділення — з пробілами)
    .replace(/[\d,{}]+(?:…|\\ldots|\\dots)/g, ' ¦ ') // «π = 3,14159…»
    .replace(/\\\\(?:\[[^\]]*\])?|\\begin\{[a-z]+\}|\\end\{[a-z]+\}|\\quad|\\qquad/g, ' ¦ ')
    .replace(/\$/g, ' ')
    .replace(/&/g, '')
    .replace(/\\text\{(?!\s*рад\s*\})[^}]*\}/g, ' ¦ ')
    .replace(/(^\s*|;\s+|\.\s+)\d\)\s/g, '$1 ¦ ') // нумерація «1) …»
    .replace(/[.,;](?=\s|$)|[«»—✓?!…]|(?<![a-z\\])[а-яіїєґА-ЯІЇЄҐ'’]{2,}(?:\.(?=\s))?/g, (s) => (s === 'рад' ? s : ' ¦ '))
    .split('¦');
  for (const sh of shmatky) {
    const ch = sh.split(ZNAK);
    for (let k = 1; k < ch.length; k += 2) {
      const [a, z, b] = [ch[k - 1], ch[k], ch[k + 1]];
      if (!a.trim() || !b.trim()) continue;
      const [x, y] = [obchyslytyTryh(a), obchyslytyTryh(b)];
      if (x === null || y === null) continue;
      perevireno++;
      const m = Math.max(1, Math.abs(x), Math.abs(y));
      // «24 : 4 = 6°»: значок лише в результаті — рахували самі градуси.
      const [ha, hb] = [a, b].map((t) => (/°/.test(t) ? 'є' : /π|\\pi|рад|sin|cos|tg/.test(t) ? 'інше' : 'нема'));
      const lysheHradusy = (ha === 'є' && hb === 'нема' && Math.abs(x - y * HRAD) <= 1e-9 * m) || (hb === 'є' && ha === 'нема' && Math.abs(x * HRAD - y) <= 1e-9 * m);
      const ok =
        z === '=' ? lysheHradusy || Math.abs(x - y) <= 1e-9 * m
        : z === '≈' || z === '\\approx' ? Math.abs(x - y) <= (pokhybka(b) ?? 0.02 * m) || Math.abs((obchyslytyTryh(a, 3.14) ?? x) - y) <= (pokhybka(b) ?? 0) // π ≈ 3,14
        : z === '<' ? x < y
        : z === '>' ? x > y
        : z === '≠' || z === '\\ne' ? Math.abs(x - y) > 1e-9 * m
        : z === '≤' || z === '\\le' ? x <= y + 1e-9 * m
        : x >= y - 1e-9 * m;
      if (!ok) pomylky.push(`хибно «${a.trim()} ${z} ${b.trim()}» (${x.toFixed(4)} і ${y.toFixed(4)}) у тексті «${tekst}»`);
    }
  }
  return { perevireno, pomylky };
}
