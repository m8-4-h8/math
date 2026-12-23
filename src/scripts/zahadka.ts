// Одна загадка на екрані: умова, кнопки або поле, підказка, пояснення після відповіді. Спільне для головної («Загадка дня»)
// і сторінки «Загадки». Розгадані загадки пам'ятає лише браузер: ["kishky-v-kutakh", …].
import { nomerDnia, siohodni } from '../zadacha-dnia/dni';
import { el, knopka } from '../zadacha-dnia/ekran/dopomoha';
import { peremishaty, vypadok } from '../zadacha-dnia/vypadok';
import { VYDY_ZAHADOK, ZAHADKY, type Zahadka } from '../zahadky';
import { nerozryvno } from './nerozryvno';
import { pravylno } from './perevirka';
import { pokhvala, salut } from './zirky';

const KLUCH = 'math-zahadky';

export function rozhadani(): Set<string> {
  try {
    const dani = JSON.parse(localStorage.getItem(KLUCH) || '[]');
    return new Set(Array.isArray(dani) ? dani : []);
  } catch {
    return new Set();
  }
}

function zapamiataty(id: string) {
  try {
    localStorage.setItem(KLUCH, JSON.stringify([...rozhadani().add(id)]));
  } catch {
    // Немає доступу до сховища — просто не пам'ятаємо.
  }
}

/** Загадки в порядку, у якому вони стають «загадкою дня»: сусідні дні мають різні види. */
export const zahadkyPoDniakh = peremishaty(vypadok('zahadky'), ZAHADKY);
export const nomerZahadkyDnia = () => nomerDnia(siohodni()) % zahadkyPoDniakh.length;

const CHYSLA_SLOVAMY = ['нуль', 'один', 'два', 'три', 'чотири', "п'ять", 'шість', 'сім', 'вісім', "дев'ять", 'десять', 'одинадцять', 'дванадцять'];
const yakTsyframy = (vvid: string) => {
  const i = CHYSLA_SLOVAMY.indexOf(vvid.trim().toLowerCase().replace(/[’ʼ]/g, "'"));
  return i < 0 ? vvid : String(i);
};

/** Кнопки стоять щоразу однаково, але правильна не завжди на тому самому місці. Числа — за зростанням. */
const poriadok = (z: Zahadka) =>
  z.varianty!.every((v) => /^\d+$/.test(v)) ? z.varianty! : peremishaty(vypadok(`zahadka/${z.id}`), z.varianty!);

export function pokazatyZahadku(misce: HTMLElement, z: Zahadka, pislia?: (rozhadano: boolean) => void) {
  const vidpovidi = [z.vidpovid].flat();
  const vyd = VYDY_ZAHADOK.find((v) => v.id === z.vyd)!;
  let pomylok = 0;
  let kinets = false;

  const vidhuk = el('p', { class: 'zg-vidhuk', 'aria-live': 'polite' });
  const poiasnennia = el('p', { class: 'zg-poiasnennia', hidden: true }, z.poiasnennia);
  const zavershyty = (vyhrano: boolean) => {
    kinets = true;
    poiasnennia.hidden = false;
    knopky.hidden = true;
    vidpovid.inert = true;
    vidpovid.querySelector('[data-virno]')?.classList.add('virno');
    misce.classList.toggle('rozhadano', vyhrano);
    vidhuk.textContent = vyhrano ? `⭐ ${pokhvala()}` : 'Тепер загадай цю загадку комусь іще 😉';
    if (vyhrano) {
      zapamiataty(z.id);
      salut(vidhuk);
    }
    pislia?.(vyhrano);
  };
  const ne = () => {
    pomylok++;
    vidpovist.disabled = false;
    vidpovist.textContent = 'Показати відповідь';
    vidhuk.textContent = pomylok > 1 ? `💡 ${nerozryvno(z.pidkazka)}` : 'Поки що ні. Подумай ще!';
  };

  let vidpovid: HTMLElement;
  if (z.varianty) {
    vidpovid = el(
      'div',
      { class: 'zg-varianty', role: 'group', 'aria-label': 'Варіанти відповіді' },
      ...poriadok(z).map((v) => {
        const b = knopka(v, () => {
          if (kinets) return;
          const tak = vidpovidi.includes(v);
          if (tak) return zavershyty(true);
          b.classList.add('nevirno');
          b.disabled = true;
          ne();
        }, { 'data-virno': vidpovidi.includes(v) });
        return b;
      }),
    );
  } else {
    const pole = el('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', placeholder: 'Число', 'aria-label': 'Твоя відповідь, число' });
    vidpovid = el(
      'form',
      {
        class: 'zg-forma',
        submit: (e) => {
          e.preventDefault();
          if (kinets || !pole.value.trim()) return;
          pravylno(yakTsyframy(pole.value), vidpovidi) ? zavershyty(true) : ne();
        },
      },
      pole,
      el('button', { type: 'submit' }, 'Перевірити'),
    );
  }

  const vidpovist = knopka('🔒 Відповідь — після твоєї спроби', () => zavershyty(false), { class: 'zg-tykho', disabled: true });
  const knopky = el(
    'div',
    { class: 'zg-knopky' },
    knopka('💡 Підказка', () => void (vidhuk.textContent = `💡 ${nerozryvno(z.pidkazka)}`), { class: 'zg-pidkazka' }),
    vidpovist,
  );
  misce.classList.remove('rozhadano');
  misce.replaceChildren(el('p', { class: 'zg-vyd' }, `${vyd.znachok} ${vyd.nazva}`), el('p', { class: 'zg-umova' }, z.umova), vidpovid, vidhuk, poiasnennia, knopky);
}
