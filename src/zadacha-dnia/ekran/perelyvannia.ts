import { khodyty, opysKhodu, shliakh, type Khid } from '../perelyvannia.ts';
import { blymnuty, el, khodiv, knopka, svg, type Ekran } from './dopomoha.ts';

export const ekranPerelyvannia: Ekran<'perelyvannia'> = (pole, z, s) => {
  let stan = [...z.pochatok];
  let istoriia: number[][] = [];
  let zvidky = -1;
  const naibilshyi = Math.max(...z.mistkist);
  const VYSOTA = 130;

  const hlechyky = z.mistkist.map((m, i) => {
    const h = Math.max(36, (m / naibilshyi) * VYSOTA);
    const voda = svg('rect', { x: 8, width: 64, y: VYSOTA + 6, height: 0, class: 'zd-voda' });
    const maliunok = svg(
      'svg',
      { viewBox: `0 0 80 ${VYSOTA + 12}`, 'aria-hidden': 'true' },
      voda,
      svg('path', { d: `M4 ${VYSOTA + 6 - h - 4} L8 ${VYSOTA + 6 - h} V${VYSOTA} q0 6 6 6 H66 q6 0 6 -6 V${VYSOTA + 6 - h} L76 ${VYSOTA + 6 - h - 4}`, class: 'zd-sklo' }),
    );
    const pidpys = el('b');
    const kn = knopka('', () => torknutysia(i), { class: 'zd-hlechyk' });
    kn.append(maliunok, pidpys, el('span', {}, `глечик на ${m} л`));
    const maly = z.kran
      ? [
          knopka('Налити', () => khid({ typ: 'nalyty', i }), { class: 'zd-mala', 'aria-label': `Налити повний глечик на ${m} л` }),
          knopka('Вилити', () => khid({ typ: 'vylyty', i }), { class: 'zd-mala', 'aria-label': `Вилити все з глечика на ${m} л` }),
        ]
      : [];
    return { korin: el('div', { class: 'zd-hlechyk-blok' }, kn, ...maly), kn, voda, pidpys, naVodu: h / m };
  });
  const lichylnyk = el('p', { class: 'zd-lichylnyk' });
  const nazad = knopka('↶ Хід назад', () => {
    const bulo = istoriia.pop();
    if (bulo) stan = bulo;
    zvidky = -1;
    s.skazaty('');
    maliuvaty();
  }, { class: 'zd-mala' });
  pole.append(el('p', { class: 'zd-meta' }, `Відміряй рівно ${z.tsil} л`), el('div', { class: 'zd-hlechyky' }, ...hlechyky.map((h) => h.korin)), el('div', { class: 'zd-riadok' }, lichylnyk, nazad));

  function maliuvaty() {
    hlechyky.forEach((h, i) => {
      const v = stan[i] * h.naVodu;
      h.voda.setAttribute('height', String(v));
      h.voda.setAttribute('y', String(VYSOTA + 6 - v));
      h.pidpys.textContent = `${stan[i]}\u00a0л`;
      h.kn.classList.toggle('obrana', i === zvidky);
      h.kn.classList.toggle('tsil', stan[i] === z.tsil);
      h.kn.setAttribute('aria-pressed', String(i === zvidky));
      h.kn.setAttribute('aria-label', `Глечик на ${z.mistkist[i]} л, у ньому ${stan[i]} л`);
    });
    lichylnyk.textContent = `Ходів: ${istoriia.length}`;
    nazad.disabled = !istoriia.length;
  }
  function khid(k: Khid) {
    zvidky = -1;
    const stalo = khodyty(z, stan, k);
    if (stalo.join() === stan.join()) {
      maliuvaty();
      return s.skazaty(k.typ === 'perelyty' && !stan[k.i] ? 'Цей глечик порожній.' : 'Так нічого не зміниться.');
    }
    istoriia.push(stan);
    stan = stalo;
    s.khid();
    s.skazaty('');
    maliuvaty();
    if (stan.includes(z.tsil)) {
      const zaivi = istoriia.length - z.naimenshe;
      s.vyhrash(zaivi > 0 ? `Вийшло за ${khodiv(istoriia.length)}. А можна навіть за ${z.naimenshe}!` : `${khodiv(istoriia.length)} — коротше вже не можна!`);
    }
  }
  function torknutysia(i: number) {
    if (zvidky < 0) {
      if (!stan[i]) return s.skazaty(z.kran ? 'Цей глечик порожній. Спершу налий у нього води.' : 'Цей глечик порожній. Почни з того, де є вода.');
      zvidky = i;
      s.skazaty('Тепер торкнись глечика, у який перелити.');
      return maliuvaty();
    }
    if (zvidky === i) {
      zvidky = -1;
      s.skazaty('');
      return maliuvaty();
    }
    khid({ typ: 'perelyty', i: zvidky, j: i });
  }
  maliuvaty();

  return {
    pravyla:
      'Поділок на глечиках немає. Торкнись одного глечика, а потім іншого, щоб перелити: вода ллється, доки перший не спорожніє або другий не наповниться.' +
      (z.kran ? '' : ' Крана немає, виливати воду не можна.'),
    spochatku() {
      stan = [...z.pochatok];
      istoriia = [];
      zvidky = -1;
      maliuvaty();
    },
    pidkazka() {
      const dali = shliakh(z, stan);
      if (!dali?.length) return;
      const [k] = dali;
      blymnuty(hlechyky[k.i].kn);
      s.skazaty(`${opysKhodu(z, k)}${dali.length > 1 ? ` Після цього лишиться щонайменше ${khodiv(dali.length - 1)}.` : ''}`, 'pidkazka');
    },
    rozviazok() {
      stan = shliakh(z, z.pochatok)!.reduce((st, k) => khodyty(z, st, k), z.pochatok);
      istoriia = [];
      maliuvaty();
      lichylnyk.textContent = '';
    },
    poiasnennia() {
      let st = z.pochatok;
      const kroky = shliakh(z, z.pochatok)!.map((k) => {
        st = khodyty(z, st, k);
        return el('li', {}, `${opysKhodu(z, k)} `, el('span', { class: 'zd-stan' }, `Стало: ${st.map((x) => `${x} л`).join(', ')}.`));
      });
      return [`Найкоротший шлях (${khodiv(z.naimenshe)}):`, el('ol', {}, ...kroky)];
    },
  };
};
