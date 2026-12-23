/** «1 тема», «3 теми», «15 тем». */
export function skilkyTem(n: number) {
  const ost10 = n % 10;
  const ost100 = n % 100;
  if (ost10 === 1 && ost100 !== 11) return `${n} тема`;
  if (ost10 >= 2 && ost10 <= 4 && (ost100 < 12 || ost100 > 14)) return `${n} теми`;
  return `${n} тем`;
}
