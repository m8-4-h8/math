/** Слово у формі, якої вимагає число: `skilky(3, 'тема', 'теми', 'тем')` → «3 теми». */
export function skilky(n: number, odna: string, dvi: string, bahato: string) {
  const ost10 = n % 10;
  const ost100 = n % 100;
  if (ost10 === 1 && ost100 !== 11) return `${n} ${odna}`;
  if (ost10 >= 2 && ost10 <= 4 && (ost100 < 12 || ost100 > 14)) return `${n} ${dvi}`;
  return `${n} ${bahato}`;
}

/** «1 тема», «3 теми», «15 тем». */
export const skilkyTem = (n: number) => skilky(n, 'тема', 'теми', 'тем');
