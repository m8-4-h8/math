// Як інший компонент запускає гру в <Trenazher zovni>: сам обирає теми й рівні, а тренажер показує завдання,
// перевіряє відповіді й повідомляє про кожну подією «tren-krok», про кінець гри — «tren-kinets», а про
// повернення до початку — «tren-pochatok».
// Так працює сторінка «Знайди прогалини» (src/components/Prohalyny.astro).
import type { Riven } from '../trenazhery/dopomoha.ts';

export interface TemaHry {
  /** «5-klas/vidsotky» — як у генератора й сторінки теми. */
  id: string;
  nazva: string;
  /** Адреса сторінки теми. */
  shliakh: string;
}

export interface Hra {
  /** Завдання гри за порядком. */
  plan: { tema: TemaHry; riven: Riven }[];
  /**
   * Тест: на завдання одна спроба, без підказок і розв'язку, є кнопка «Не знаю». Якщо не вийшло, у кінці буде
   * легше завдання з тієї самої теми: так видно, чи забулося щось складніше, чи сама основа.
   */
  test?: boolean;
  /** Давати варіанти відповіді й там, де зазвичай її вписують. */
  varianty?: boolean;
}

/** Подія «tren-krok»: дитина відповіла. `virno` — правильно з першої спроби. */
export interface VidpovidNaKrok {
  id: string;
  riven: Riven;
  virno: boolean;
}

export interface TrenazherElement extends HTMLElement {
  zapustyty(hra: Hra): Promise<void>;
  doPochatku(): void;
}
