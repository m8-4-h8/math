import { obchyslyty, poiasnytyZnaky, zapys, type Znak } from '../znaky.ts';
import { blymnuty, el, knopka, type Ekran } from './dopomoha.ts';

const NAZVY: Record<Znak, string> = { '+': 'плюс', '−': 'мінус', '·': 'помножити', ':': 'поділити' };

export const ekranZnaky: Ekran<'znaky'> = (pole, z, s) => {
  let znaky: (Znak | null)[] = Array(z.chysla.length - 1).fill(null);
  let obrane = 0;
  let pidkazok = 0;

  const misca = znaky.map((_, i) => knopka('', () => obraty(i), { class: 'zd-misce' }));
  const vyraz = el(
    'div',
    { class: 'zd-vyraz', role: 'group', 'aria-label': 'Вираз' },
    ...z.chysla.flatMap((c, i) => [...(i ? [misca[i - 1]] : []), el('span', { class: 'zd-chyslo' }, `${c}`)]),
  );
  const zaraz = el('p', { class: 'zd-lichylnyk' });
  const klavisha = (zn: Znak) => knopka(zn, () => postavyty(zn), { class: 'zd-klavisha', 'aria-label': NAZVY[zn] });
  pole.append(
    el('p', { class: 'zd-meta' }, `Має вийти ${z.tsil}`),
    vyraz,
    zaraz,
    el('div', { class: 'zd-klaviatura', role: 'group', 'aria-label': 'Знаки дій' }, ...z.znaky.map(klavisha)),
  );

  function maliuvaty() {
    misca.forEach((m, i) => {
      m.textContent = znaky[i] ?? '';
      m.classList.toggle('obrana', i === obrane);
      m.setAttribute('aria-pressed', String(i === obrane));
      m.setAttribute('aria-label', `Знак між ${z.chysla[i]} і ${z.chysla[i + 1]}: ${znaky[i] ? NAZVY[znaky[i]!] : 'порожньо'}`);
    });
    const vsi = znaky.every(Boolean);
    const r = vsi ? obchyslyty(z.chysla, znaky as Znak[]) : null;
    zaraz.textContent = r === null ? 'Постав усі знаки, і тут з\'явиться результат.' : `Зараз виходить ${tekstChysla(r)}`;
    return r;
  }
  function obraty(i: number) {
    obrane = i;
    maliuvaty();
  }
  function postavyty(zn: Znak) {
    znaky[obrane] = zn;
    const porozhnie = znaky.indexOf(null);
    if (porozhnie >= 0) obrane = porozhnie;
    s.khid();
    const r = maliuvaty();
    if (r === null) return s.skazaty('');
    if (Math.abs(r - z.tsil) < 1e-9) return s.vyhrash();
    s.skazaty(`${r > z.tsil ? 'Забагато' : 'Замало'}. Торкнись знака, який хочеш змінити.`, 'pohano');
  }
  pole.addEventListener('keydown', (e) => {
    const zn = ({ '+': '+', '-': '−', '*': '·', x: '·', '/': ':', ':': ':' } as Record<string, Znak>)[e.key];
    if (!zn || !z.znaky.includes(zn)) return;
    e.preventDefault();
    postavyty(zn);
  });
  maliuvaty();

  /** Розв'язок, до якого найближче те, що вже поставлено. */
  const blyzkyi = () => {
    const zbihiv = (r: Znak[]) => r.filter((x, i) => x === znaky[i]).length;
    return z.rozviazky.reduce((a, b) => (zbihiv(b) > zbihiv(a) ? b : a));
  };

  return {
    pravyla: `Постав знаки дій так, щоб вийшло число дня — ${z.tsil}. Не забувай: ${z.znaky.includes(':') ? 'множення й ділення' : 'множення'} виконують раніше за додавання й віднімання.`,
    spochatku() {
      znaky = znaky.map(() => null);
      obrane = 0;
      maliuvaty();
    },
    pidkazka() {
      const r = blyzkyi();
      const mnozhennia = r.indexOf('·');
      const i = pidkazok++ === 0 && znaky[mnozhennia] !== '·' ? mnozhennia : r.findIndex((x, k) => x !== znaky[k]);
      if (i < 0) return;
      obraty(i);
      blymnuty(misca[i]);
      s.skazaty(`Між ${z.chysla[i]} і ${z.chysla[i + 1]} постав «${r[i]}».`, 'pidkazka');
    },
    rozviazok() {
      znaky = [...z.rozviazky[0]];
      obrane = -1;
      maliuvaty();
    },
    poiasnennia() {
      const moie = znaky as Znak[];
      const inshi = z.rozviazky.filter((r) => r.join() !== moie.join());
      return [...poiasnytyZnaky(z.chysla, moie), ...(inshi.length ? [`Є ще один спосіб: ${zapys(z.chysla, inshi[0])} = ${z.tsil}.`] : [])];
    },
  };
};

/** Дробове значення (після ділення не націло) показуємо наближено. */
const tekstChysla = (r: number) => (Number.isInteger(+r.toFixed(9)) ? `${Math.round(r)}` : `≈ ${r.toFixed(2).replace('.', ',')}`).replace('-', '−');
