// Остання правка кожної сторінки перед записом: короткі вирази в тексті не рвуться (див. ./perenosy-tekstu.ts).
import { defineMiddleware } from 'astro:middleware';
import { tekstBezRozryviv } from './perenosy-tekstu.ts';

export const onRequest = defineMiddleware(async (_, next) => {
  const vidpovid = await next();
  if (!vidpovid.headers.get('content-type')?.startsWith('text/html')) return vidpovid;
  return new Response(tekstBezRozryviv(await vidpovid.text()), vidpovid);
});
