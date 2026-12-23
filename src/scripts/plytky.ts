// Зірочки на плитках тем (components/PlytkyTem.astro): скільки завдань «Перевір себе» вже розв'язано.
import { usiZirky } from './zirky';

/** Дописує зірочки плиткам усередині `de` і повертає, скільки їх зібрано і скільки всього. */
export function pokazatyZirky(de: ParentNode) {
  const zirky = usiZirky();
  let zibrano = 0;
  let vsoho = 0;
  de.querySelectorAll<HTMLAnchorElement>('a[data-zavdan]').forEach((a) => {
    const zavdan = Number(a.dataset.zavdan);
    const moi = Math.min((zirky[a.dataset.shliakh || ''] || []).length, zavdan);
    zibrano += moi;
    vsoho += zavdan;
    const mitka = a.querySelector<HTMLElement>('.plytka-zirky');
    if (!mitka || !moi) return;
    mitka.hidden = false;
    mitka.textContent = moi === zavdan ? `🏆 ${moi}/${zavdan}` : `⭐ ${moi}/${zavdan}`;
    mitka.title = `Розв'язано завдань: ${moi} з ${zavdan}`;
    mitka.classList.toggle('vsi', moi === zavdan);
  });
  return { zibrano, vsoho };
}
