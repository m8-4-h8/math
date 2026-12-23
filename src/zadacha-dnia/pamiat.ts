// Які дні й рівні розв'язано: { "2026-12-23": [1, 2] }. Як і зірочки, зберігається лише в браузері.
import type { Riven } from './vydy.ts';

const KLUCH = 'math-zadacha-dnia';

export function rozviazaniDni(): Record<string, Riven[]> {
  try {
    const dani = JSON.parse(localStorage.getItem(KLUCH) || '{}');
    return dani && typeof dani === 'object' ? dani : {};
  } catch {
    return {};
  }
}

export function zapamiatatyDen(den: string, riven: Riven) {
  const vsi = rozviazaniDni();
  vsi[den] = [...new Set([...(vsi[den] ?? []), riven])].sort();
  try {
    localStorage.setItem(KLUCH, JSON.stringify(vsi));
  } catch {
    // Немає доступу до сховища — зірочка лишиться до перезавантаження сторінки.
  }
}
