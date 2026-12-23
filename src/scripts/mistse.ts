// Де дитина зупинилась: її клас і остання відкрита тема кожного класу. Як і зірочки, це зберігається лише
// в браузері (localStorage). Головна читає ті самі ключі у components/holovna/MiiKlas.astro.
const KLAS = 'math-klas'; // "5"
const OSTANNI = 'math-ostanni'; // { "5": { shliakh, nazva, ikonka } }

export interface OstanniaTema {
  shliakh: string;
  nazva: string;
  ikonka: string;
}

function usiOstanni(): Record<string, OstanniaTema> {
  try {
    const dani = JSON.parse(localStorage.getItem(OSTANNI) || '{}');
    return dani && typeof dani === 'object' ? dani : {};
  } catch {
    return {};
  }
}

export const ostanniaTema = (klas: string): OstanniaTema | undefined => usiOstanni()[klas];

export function zapamiatatyKlas(klas: string) {
  try {
    localStorage.setItem(KLAS, klas);
  } catch {
    // Немає доступу до сховища — просто не пам'ятаємо.
  }
}

/** Відкрито тему. Клас дитини не міняємо, якщо його вже обрано: у чужий клас могли зайти повторити. */
export function zapamiatatyTemu(klas: string, tema: OstanniaTema) {
  try {
    localStorage.setItem(OSTANNI, JSON.stringify({ ...usiOstanni(), [klas]: tema }));
    if (!localStorage.getItem(KLAS)) localStorage.setItem(KLAS, klas);
  } catch {
    // Немає доступу до сховища — просто не пам'ятаємо.
  }
}
