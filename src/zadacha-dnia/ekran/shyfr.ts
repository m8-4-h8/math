import { opysSproby, skhodytsia } from '../shyfr.ts';
import { blymnuty, el, knopka, malaKnopka, type Ekran } from './dopomoha.ts';

/** Клітинки біля спроби: зелена — цифра на місці, жовта — не на місці, порожня — нічого не підійшло. */
const mitky = (tochno: number, maizhe: number) => {
  const usi = [...Array<string>(tochno).fill('tochno'), ...Array<string>(maizhe).fill('maizhe')];
  return (usi.length ? usi : ['']).map((klas) => el('i', { class: klas }));
};

const MISTSIA = ['першому', 'другому', 'третьому', 'четвертому'];

export const ekranShyfr: Ekran<'shyfr'> = (pole, z, s) => {
  let stan: (number | null)[] = Array(z.dovzhyna).fill(null);
  let obrane = 0;
  let kreslymo = false;
  const zakresleni = new Set<number>();
  const pusta = z.sproby.findIndex((x) => !x.tochno && !x.maizhe);

  const sproby = z.sproby.map((x) =>
    el(
      'li',
      {},
      el('span', { class: 'zd-sproba-tsyfry' }, ...x.tsyfry.map((c) => el('span', {}, `${c}`))),
      el('span', { class: 'zd-sproba-opys' }, el('span', { class: 'zd-mitky', 'aria-hidden': 'true' }, ...mitky(x.tochno, x.maizhe)), opysSproby(x)),
      el('span', { class: 'zd-sproba-znak' }),
    ),
  );
  const misca = stan.map((_, i) => knopka('', () => obraty(i), { class: 'zd-misce shyfr' }));
  const klavishi = z.tsyfry.map((c) => knopka(`${c}`, () => natysnuty(c), { class: 'zd-klavisha' }));
  const olivets = malaKnopka('Викреслювати', () => {
    kreslymo = !kreslymo;
    s.skazaty(kreslymo ? 'Торкайся цифр, яких точно немає в шифрі. Щоб знову вписувати, натисни «Викреслювати» ще раз.' : '');
    maliuvaty();
  });
  pole.append(
    el('ul', { class: 'zd-sproby' }, ...sproby),
    el('div', { class: 'zd-vyraz', role: 'group', 'aria-label': 'Шифр' }, ...misca),
    el('div', { class: `zd-klaviatura${z.tsyfry.length > 6 ? ' piat' : ''}`, role: 'group', 'aria-label': 'Цифри' }, ...klavishi),
    el('div', { class: 'zd-riadok' }, olivets),
  );

  function maliuvaty() {
    const povnyi = stan.every((c) => c !== null);
    misca.forEach((m, i) => {
      m.textContent = stan[i] === null ? '' : `${stan[i]}`;
      m.classList.toggle('obrana', i === obrane);
      m.setAttribute('aria-pressed', String(i === obrane));
      m.setAttribute('aria-label', `Цифра на ${MISTSIA[i]} місці: ${stan[i] ?? 'порожньо'}`);
    });
    klavishi.forEach((k, i) => {
      k.classList.toggle('zakreslena', zakresleni.has(z.tsyfry[i]));
      k.setAttribute('aria-label', `${z.tsyfry[i]}${zakresleni.has(z.tsyfry[i]) ? ', викреслена' : ''}`);
    });
    olivets.setAttribute('aria-pressed', String(kreslymo));
    const vidpovidnist = z.sproby.map((x) => (povnyi ? skhodytsia(stan as number[], x) : null));
    sproby.forEach((li, i) => {
      li.className = vidpovidnist[i] === null ? '' : vidpovidnist[i] ? 'tak' : 'ni';
      li.lastElementChild!.textContent = vidpovidnist[i] === null ? '' : vidpovidnist[i] ? '✓' : '✗';
    });
    return vidpovidnist;
  }
  function obraty(i: number) {
    obrane = i;
    maliuvaty();
  }
  function natysnuty(c: number) {
    s.khid();
    if (kreslymo) {
      if (!zakresleni.delete(c)) zakresleni.add(c);
      return void maliuvaty();
    }
    const bulo = stan.indexOf(c);
    if (bulo >= 0) stan[bulo] = null; // усі цифри шифру різні: цифра переходить на нове місце
    stan[obrane] = c;
    const porozhnie = stan.indexOf(null);
    if (porozhnie >= 0) obrane = porozhnie;
    const v = maliuvaty();
    if (v.every((x) => x === true)) return s.vyhrash('Сейф відчинено');
    if (porozhnie >= 0) return s.skazaty('');
    s.skazaty('Не відчиняється. Подивись, з якою підказкою твій шифр не сходиться (✗), і зміни цифру.', 'pohano');
  }
  pole.addEventListener('keydown', (e) => {
    if (!/^\d$/.test(e.key) || !z.tsyfry.includes(Number(e.key))) return;
    e.preventDefault();
    natysnuty(Number(e.key));
  });
  maliuvaty();

  return {
    pravyla:
      `Шифр — ${z.dovzhyna} різні цифри ${z.tsyfry[0] ? 'від 1 до 6' : 'від 0 до 9'}. Ось невдалі спроби відкрити сейф і те, що в них було правильного. ` +
      'Зелена клітинка — цифра на місці, жовта — цифра в шифрі є, але стоїть не там.',
    spochatku() {
      stan = stan.map(() => null);
      zakresleni.clear();
      kreslymo = false;
      obrane = 0;
      maliuvaty();
    },
    pidkazka() {
      if (pusta >= 0 && !z.sproby[pusta].tsyfry.every((c) => zakresleni.has(c)) && !stan.some((c) => c !== null)) {
        z.sproby[pusta].tsyfry.forEach((c) => zakresleni.add(c));
        maliuvaty();
        blymnuty(sproby[pusta]);
        return s.skazaty(`Почни з виділеної спроби: у ній жодної правильної цифри. Тож ${z.sproby[pusta].tsyfry.join(', ')} можна викреслити.`, 'pidkazka');
      }
      const i = z.vidpovid.findIndex((c, k) => c !== stan[k]);
      if (i < 0) return;
      obraty(i);
      blymnuty(misca[i]);
      s.skazaty(`На ${MISTSIA[i]} місці стоїть ${z.vidpovid[i]}.`, 'pidkazka');
    },
    rozviazok() {
      stan = [...z.vidpovid];
      obrane = -1;
      maliuvaty();
    },
    poiasnennia: () => [
      `Шифр — ${z.vidpovid.join('')}. Перевіримо кожну спробу:`,
      el(
        'ul',
        {},
        ...z.sproby.map((x) => {
          const tochno = x.tsyfry.filter((c, i) => z.vidpovid[i] === c);
          const maizhe = x.tsyfry.filter((c, i) => z.vidpovid[i] !== c && z.vidpovid.includes(c));
          const slova = [tochno.length && `${tochno.join(', ')} на місці`, maizhe.length && `${maizhe.join(', ')} не там`].filter(Boolean);
          return el('li', {}, el('b', {}, x.tsyfry.join('')), ` — ${slova.join('; ') || 'жодна цифра не підходить'}.`);
        }),
      ),
    ],
  };
};
