import { khrest, rozviazatySvitliachkiv, torknutysia } from '../svitliachky.ts';
import { blymnuty, dotykiv, el, knopka, type Ekran } from './dopomoha.ts';

export const ekranSvitliachky: Ekran<'svitliachky'> = (pole, z, s) => {
  const { n } = z;
  let stan = [...z.pochatok];
  let dotyky = 0;
  const mistse = (i: number) => `рядок ${Math.floor(i / n) + 1}, стовпчик ${(i % n) + 1}`;

  const klitynky = stan.map((_, i) => {
    const kl = knopka('', () => khid(i), { class: 'zd-svit' });
    // Показуємо, кого зачепить дотик, ще до натискання.
    for (const [podiia, tak] of [['pointerenter', true], ['focus', true], ['pointerleave', false], ['blur', false]] as const)
      kl.addEventListener(podiia, () => khrest(n, i).forEach((j) => klitynky[j].classList.toggle('zachepyt', tak)));
    return kl;
  });
  const lichylnyk = el('p', { class: 'zd-lichylnyk' });
  pole.append(el('div', { class: 'zd-svitliachky', style: `--n: ${n}`, role: 'group', 'aria-label': 'Поле світлячків' }, ...klitynky), lichylnyk);

  function maliuvaty() {
    klitynky.forEach((kl, i) => {
      kl.classList.toggle('svityt', stan[i]);
      kl.setAttribute('aria-label', `${mistse(i)}: ${stan[i] ? 'світиться' : 'не світиться'}`);
    });
    lichylnyk.textContent = `Дотиків: ${dotyky}. Найменше можна за ${z.naimenshe}.`;
  }
  function khid(i: number) {
    stan = torknutysia(n, stan, i);
    dotyky++;
    s.khid();
    s.skazaty('');
    maliuvaty();
    if (stan.every(Boolean))
      s.vyhrash(dotyky > z.naimenshe ? `Усі світяться. Вийшло за ${dotykiv(dotyky)}, а можна за ${z.naimenshe}` : 'Усі світяться, і зайвих дотиків немає');
  }
  maliuvaty();

  return {
    pravyla: 'Засвіти всіх світлячків. Дотик перемикає самого світлячка і його сусідів згори, знизу, ліворуч і праворуч: хто світився — гасне, хто спав — засвічується.',
    spochatku() {
      stan = [...z.pochatok];
      dotyky = 0;
      maliuvaty();
    },
    pidkazka() {
      const r = rozviazatySvitliachkiv(n, stan)!;
      if (!r.length) return;
      blymnuty(klitynky[r[0]]);
      s.skazaty(`Торкнись виділеного світлячка (${mistse(r[0])}). Лишилося щонайменше ${dotykiv(r.length)}.`, 'pidkazka');
    },
    rozviazok() {
      stan = stan.map(() => true);
      maliuvaty();
      lichylnyk.textContent = '';
    },
    poiasnennia() {
      const r = rozviazatySvitliachkiv(n, z.pochatok)!;
      const skhema = el('div', { class: 'zd-svit-skhema', style: `--n: ${n}`, role: 'img', 'aria-label': r.map(mistse).join('; ') });
      z.pochatok.forEach((svityt, i) => skhema.append(el('span', { class: `${svityt ? 'svityt' : ''} ${r.includes(i) ? 'dotyk' : ''}` })));
      return [`Від початку досить торкнутися ${r.length === 1 ? 'одного світлячка, він у кільці' : `${r.length} світлячків у кільцях, у будь-якому порядку`}:`, skhema];
    },
  };
};
