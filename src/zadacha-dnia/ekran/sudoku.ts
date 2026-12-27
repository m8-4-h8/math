import { ikonkaEl } from '../../ikonky.ts';
import { konflikty, nastupnyiKrok } from '../sudoku.ts';
import { blymnuty, el, knopka, type Ekran } from './dopomoha.ts';

export const ekranSudoku: Ekran<'sudoku'> = (pole, z, s) => {
  const { n } = z;
  let stan = [...z.dano];
  let obrana = z.dano.indexOf(0);
  const mistse = (i: number) => `рядок ${Math.floor(i / n) + 1}, стовпчик ${(i % n) + 1}`;

  const klitynky = stan.map((_, i) =>
    knopka('', () => obraty(i), {
      class: ['zd-sud-kl', (i % n) % z.blokS === 0 && i % n && 'liva', Math.floor(i / n) % z.blokR === 0 && i >= n && 'verkh'].filter(Boolean).join(' '),
    }),
  );
  const sitka = el('div', { class: 'zd-sud', style: `--n: ${n}`, role: 'group', 'aria-label': 'Поле судоку' }, ...klitynky);
  const sterty = knopka('', () => vpysaty(0), { class: 'zd-klavisha', 'aria-label': 'Стерти цифру' });
  sterty.append(ikonkaEl('sterty'));
  const tsyfry = el(
    'div',
    { class: 'zd-klaviatura', role: 'group', 'aria-label': 'Цифри' },
    ...Array.from({ length: n }, (_, k) => knopka(`${k + 1}`, () => vpysaty(k + 1), { class: 'zd-klavisha' })),
    sterty,
  );
  pole.append(sitka, tsyfry);

  function maliuvaty() {
    const pohani = konflikty(z, stan);
    klitynky.forEach((kl, i) => {
      kl.textContent = stan[i] ? `${stan[i]}` : '';
      kl.classList.toggle('dano', z.dano[i] > 0);
      kl.classList.toggle('obrana', i === obrana);
      kl.classList.toggle('taka-sama', i !== obrana && stan[i] > 0 && stan[i] === stan[obrana]);
      kl.classList.toggle('konflikt', pohani.includes(i));
      kl.setAttribute('aria-label', `${mistse(i)}: ${stan[i] || 'порожньо'}`);
      kl.setAttribute('aria-pressed', String(i === obrana));
    });
    return pohani;
  }
  function obraty(i: number) {
    obrana = i;
    maliuvaty();
  }
  function vpysaty(c: number) {
    if (z.dano[obrana]) return s.skazaty('Цю цифру дано в умові. Обери порожню клітинку.');
    stan[obrana] = c;
    s.khid();
    const pohani = maliuvaty();
    if (c && pohani.includes(obrana)) return s.skazaty(`Цифра ${c} тут повторюється: подивись на червоні клітинки.`, 'pohano');
    if (stan.every(Boolean) && !pohani.length) return s.vyhrash();
    s.skazaty('');
  }
  pole.addEventListener('keydown', (e) => {
    const ruh = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[e.key];
    if (ruh) {
      const i = obrana + ruh;
      if (i < 0 || i >= n * n || (Math.abs(ruh) === 1 && Math.floor(i / n) !== Math.floor(obrana / n))) return;
      obraty(i);
      klitynky[i].focus();
    } else if (Number(e.key) >= 1 && Number(e.key) <= n) vpysaty(Number(e.key));
    else if (e.key === 'Backspace' || e.key === 'Delete') vpysaty(0);
    else return;
    e.preventDefault();
  });
  maliuvaty();

  return {
    pravyla:
      n === 4
        ? 'Впиши цифри від 1 до 4. У кожному рядку, кожному стовпчику й кожному квадраті 2 × 2 вони мають бути різні.'
        : 'Впиши цифри від 1 до 6. У кожному рядку, кожному стовпчику й кожному прямокутнику 2 × 3 вони мають бути різні.',
    spochatku() {
      stan = [...z.dano];
      maliuvaty();
    },
    pidkazka() {
      const khyba = stan.findIndex((c, i) => c && c !== z.rozviazok[i]);
      if (khyba >= 0) {
        obraty(khyba);
        blymnuty(klitynky[khyba]);
        return s.skazaty(`Тут цифра ${stan[khyba]} не підходить. Зітри її та подумай ще.`, 'pidkazka');
      }
      const k = nastupnyiKrok(z, stan);
      if (!k) return;
      obraty(k.i);
      blymnuty(klitynky[k.i]);
      s.skazaty(`Подивись на виділену клітинку. ${k.chomu}`, 'pidkazka');
    },
    rozviazok() {
      stan = [...z.rozviazok];
      obrana = -1;
      maliuvaty();
    },
    poiasnennia() {
      const st = [...z.dano];
      const kroky = Array.from({ length: 3 }, () => {
        const k = nastupnyiKrok(z, st)!;
        st[k.i] = k.tsyfra;
        const de = mistse(k.i);
        return el('li', {}, `${de[0].toUpperCase()}${de.slice(1)} — ${k.tsyfra}. ${k.chomu}`);
      });
      return ['Можна було почати так:', el('ol', {}, ...kroky), 'Решту клітинок заповнюють так само: щоразу шукай місце, про яке можна сказати напевно.'];
    },
  };
};
