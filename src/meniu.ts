// Меню збоку: дитині показуємо лише теми її класу, а не всі дев'ять класів одразу.
// Повне меню описане в astro.config.mjs; тут для кожної сторінки лишаємо з нього потрібне:
//   Головна, Задача дня, Тренажер … → свій клас і його розділи → «Інші класи» → «Як намалювати задачу», «Поради».
import { defineRouteMiddleware, type StarlightRouteData } from '@astrojs/starlight/route-data';
import { ikonkaUrl, type NazvaIkonky } from './ikonky';

type Punkt = StarlightRouteData['sidebar'][number];
type Posylannia = Extract<Punkt, { type: 'link' }>;
type Hrupa = Extract<Punkt, { type: 'group' }>;

const baza = import.meta.env.BASE_URL.replace(/\/$/, '');

const posylannia = (label: string, shliakh: string, attrs: Posylannia['attrs'] = {}): Posylannia => ({
  type: 'link',
  label,
  href: `${baza}${shliakh}`,
  isCurrent: false,
  badge: undefined,
  attrs,
});

/** Іконки сторінок, спільних для всіх класів. Контур малює src/styles/ikonky.css. */
const IKONKY_PUNKTIV: Record<string, NazvaIkonky> = {
  '/': 'dim',
  '/zadacha-dnia/': 'holovolomka',
  '/trenazher/': 'hantel',
  '/prohalyny/': 'lupa',
  '/zahadky/': 'zapytannia',
};

const zIkonkoiu = (p: Posylannia): Posylannia => {
  const nazva = IKONKY_PUNKTIV[p.href.slice(baza.length)];
  return nazva ? { ...p, attrs: { ...p.attrs, 'data-ik': '', style: `--ik: ${ikonkaUrl(nazva)}` } } : p;
};

const persha = (p: Punkt): Posylannia | undefined => (p.type === 'link' ? p : p.entries.map(persha).find(Boolean));

/** «/math/6-klas/proportsii/» → «6-klas». */
const papkaAdresy = (href = '') => href.slice(baza.length).split('/')[1];

const nomerKlasu = (papka = '') => Number(papka.match(/^(\d+)-klas$/)?.[1]) || null;

export const onRequest = defineRouteMiddleware(({ locals }) => {
  const storinka = locals.starlightRoute;
  const papka = storinka.id.split('/')[0];
  const mii = nomerKlasu(papka);

  const klasy = new Map<number, Hrupa>();
  const okremi: Posylannia[] = [];
  const hrupy: Hrupa[] = [];
  for (const p of storinka.sidebar) {
    const nomer = nomerKlasu(papkaAdresy(persha(p)?.href));
    if (p.type === 'link') okremi.push(p);
    else if (nomer) klasy.set(nomer, p);
    else hrupy.push(p);
  }

  const inshi = [...klasy.keys()].filter((n) => n !== mii);
  storinka.sidebar = [
    ...[posylannia('Головна', '/'), ...okremi].map(zIkonkoiu),
    ...(mii ? [posylannia(`${mii} клас: усі теми`, `/${mii}-klas/`, { 'data-mii-klas': mii }), ...(klasy.get(mii)?.entries ?? [])] : []),
    {
      type: 'group',
      label: mii ? 'Інші класи' : 'Класи',
      // На сторінках поза класами й розділами (тренажер) класи видно одразу.
      collapsed: Boolean(mii) || storinka.id.includes('/'),
      badge: undefined,
      entries: inshi.map((n) => posylannia(`${n} клас`, `/${n}-klas/`, { 'data-inshyi': n })),
    },
    ...hrupy,
  ];

  // «Назад» і «Далі» внизу не виводять за межі класу чи розділу: після останньої теми 5 класу
  // не починається 6-й.
  const { prev, next } = storinka.pagination;
  storinka.pagination = {
    prev: papkaAdresy(prev?.href) === papka ? prev : undefined,
    next: papkaAdresy(next?.href) === papka ? next : undefined,
  };
});
