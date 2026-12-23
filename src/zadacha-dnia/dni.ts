// Дні задачі: «2026-12-23» за годинником того, хто відкрив сторінку. Новий день починається опівночі, а не за Гринвічем.
const DOBA = 86_400_000;

const dvi = (n: number) => String(n).padStart(2, '0');

export const siohodni = (d = new Date()) => `${d.getFullYear()}-${dvi(d.getMonth() + 1)}-${dvi(d.getDate())}`;

const utc = (den: string) => {
  const [r, m, d] = den.split('-').map(Number);
  return Date.UTC(r, m - 1, d);
};

/** Порядковий номер дня: сусідні дні мають сусідні номери. */
export const nomerDnia = (den: string) => Math.round(utc(den) / DOBA);

/** День за `n` днів після `den` (від'ємне `n` — до нього). */
export const cherezDniv = (den: string, n: number) => new Date(utc(den) + n * DOBA).toISOString().slice(0, 10);

/** 0 — понеділок, 6 — неділя. */
export const denTyzhnia = (den: string) => (nomerDnia(den) + 3) % 7;

/** Номер тижня; тиждень починається з понеділка. */
export const nomerTyzhnia = (den: string) => Math.floor((nomerDnia(den) + 3) / 7);

export const chysloMisiatsia = (den: string) => Number(den.slice(8));

export const DNI = ['понеділок', 'вівторок', 'середа', 'четвер', "п'ятниця", 'субота', 'неділя'];
export const DNI_KOROTKO = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
const MISIATSI = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];

/** «середа, 23 грудня». */
export const pidpysDnia = (den: string) => `${DNI[denTyzhnia(den)]}, ${chysloMisiatsia(den)} ${MISIATSI[Number(den.slice(5, 7)) - 1]}`;
