// Зірочки за розв'язані завдання. Зберігаються лише в браузері дитини (localStorage):
// { "/math/5-klas/drib-vid-chysla/": [0, 2] } — номери розв'язаних завдань на сторінці.
// Якщо браузер не дозволяє зберігати (приватне вікно), усе працює, просто без пам'яті.
import { ikonkaEl } from '../ikonky';

const KLUCH = 'math-zirky';

type Zirky = Record<string, number[]>;

function normShliakh(shliakh: string) {
  return shliakh.endsWith('/') ? shliakh : shliakh + '/';
}

export function usiZirky(): Zirky {
  try {
    const dani = JSON.parse(localStorage.getItem(KLUCH) || '{}');
    return dani && typeof dani === 'object' ? dani : {};
  } catch {
    return {};
  }
}

export function zirkyStorinky(shliakh = location.pathname): number[] {
  return usiZirky()[normShliakh(shliakh)] || [];
}

export function dodatyZirku(nomer: number, shliakh = location.pathname) {
  const vsi = usiZirky();
  const kluch = normShliakh(shliakh);
  const spysok = new Set(vsi[kluch] || []);
  spysok.add(nomer);
  vsi[kluch] = [...spysok].sort((a, b) => a - b);
  try {
    localStorage.setItem(KLUCH, JSON.stringify(vsi));
  } catch {
    // Немає доступу до сховища — зірочка залишиться лише до перезавантаження сторінки.
  }
}

const SHMATOCHKIV = 12;
const KOLORY = ['--ill-1', '--ill-3', '--ill-4', '--dt-accent'];

/** Зірочки й папірці, що розлітаються з точки: маленьке свято за правильну відповідь. */
export function salut(dzherelo: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = dzherelo.getBoundingClientRect();
  for (let i = 0; i < SHMATOCHKIV; i++) {
    const s = i % 2 ? document.createElement('span') : ikonkaEl('zirka', 'ik-zirka');
    s.style.cssText = `position:fixed;left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;pointer-events:none;z-index:1000;
      ${i % 2 ? `width:.375rem;height:.625rem;border-radius:.125rem;background:var(${KOLORY[(i >> 1) % KOLORY.length]})` : 'color:var(--dt-star)'}`;
    document.body.appendChild(s);
    const kut = ((i + 0.5 * Math.random()) / SHMATOCHKIV) * Math.PI * 2;
    const dal = 48 + Math.random() * 40;
    s.animate(
      [
        { transform: 'translate(-50%, -50%) scale(.6)', opacity: 1 },
        { opacity: 1, offset: 0.55 },
        { transform: `translate(-50%, -50%) translate(${Math.cos(kut) * dal}px, ${Math.sin(kut) * dal - 16}px) rotate(${Math.random() * 240 - 120}deg)`, opacity: 0 },
      ],
      { duration: 800, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    ).onfinish = () => s.remove();
  }
}

const POKHVALA = ['Правильно', 'Саме так', 'Усе вийшло', 'Так і є', 'Точно'];

export function pokhvala() {
  return POKHVALA[Math.floor(Math.random() * POKHVALA.length)];
}
