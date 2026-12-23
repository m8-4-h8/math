import { ROBOTY, skhodytsiaRobot, tekstTverdzhennia } from '../roboty.ts';
import { blymnuty, el, knopka, type Ekran } from './dopomoha.ts';

export const ekranRoboty: Ekran<'roboty'> = (pole, z, s) => {
  let stan: (boolean | null)[] = z.slova.map(() => null);
  const nazva = (i: number) => ROBOTY[z.khto[i]].nazva;

  const kartky = z.slova.map((t, i) => {
    const vybir = ([true, false] as const).map((pravda) =>
      knopka(pravda ? '😇 Чесний' : '🤥 Брехун', () => obraty(i, pravda), { class: 'zd-mala', 'aria-label': `${nazva(i)} ${pravda ? 'каже правду' : 'бреше'}` }),
    );
    const korin = el(
      'li',
      { style: `--kolir: ${ROBOTY[z.khto[i]].kolir}` },
      el('span', { class: 'zd-robot', 'aria-hidden': 'true' }, '🤖'),
      el('div', { class: 'zd-robot-slova' }, el('b', {}, nazva(i)), el('p', {}, `«${tekstTverdzhennia(z.khto, t, i)}»`)),
      el('div', { class: 'zd-robot-vybir', role: 'group', 'aria-label': `${nazva(i)}: каже правду чи бреше` }, ...vybir),
    );
    return { korin, vybir };
  });
  pole.append(el('ul', { class: 'zd-roboty' }, ...kartky.map((k) => k.korin)));

  function maliuvaty() {
    kartky.forEach(({ vybir }, i) =>
      vybir.forEach((b, k) => {
        const tak = stan[i] === (k === 0);
        b.classList.toggle('uvimkneno', tak);
        b.setAttribute('aria-pressed', String(tak));
      }),
    );
  }
  function obraty(i: number, pravda: boolean) {
    stan[i] = stan[i] === pravda ? null : pravda;
    s.khid();
    maliuvaty();
    if (stan.includes(null)) return s.skazaty('');
    const usi = stan as boolean[];
    const khyba = usi.findIndex((_, k) => !skhodytsiaRobot(z.slova, usi, k));
    if (khyba < 0) return s.vyhrash();
    blymnuty(kartky[khyba].korin);
    s.skazaty(
      usi[khyba]
        ? `Не сходиться: у тебе ${nazva(khyba)} каже правду, але тоді його слова — неправда.`
        : `Не сходиться: у тебе ${nazva(khyba)} бреше, але тоді його слова — правда.`,
      'pohano',
    );
  }
  maliuvaty();

  let pidkazok = 0;
  return {
    pravyla: 'Одні роботи завжди кажуть правду, інші завжди брешуть. Познач, хто є хто. «Однакові» — це коли обидва кажуть правду або обидва брешуть.',
    spochatku() {
      stan = stan.map(() => null);
      maliuvaty();
    },
    pidkazka() {
      if (pidkazok++ === 0) return s.skazaty(`${z.poiasnennia[0]} Що тоді з цього випливає?`, 'pidkazka');
      const i = stan.findIndex((x, k) => x !== z.vidpovid[k]);
      if (i < 0) return;
      blymnuty(kartky[i].korin);
      s.skazaty(`${nazva(i)} ${z.vidpovid[i] ? 'каже правду' : 'бреше'}.`, 'pidkazka');
    },
    rozviazok() {
      stan = [...z.vidpovid];
      maliuvaty();
    },
    poiasnennia: () => [el('ol', {}, ...z.poiasnennia.map((p) => el('li', {}, p)))],
  };
};
