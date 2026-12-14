// Vercel Edge Middleware: HTTP Basic Auth for /quote (checked on the server).
// Set QUOTE_USER and QUOTE_PASSWORD in Vercel > Project > Settings > Environment Variables.
export const config = { matcher: ['/quote', '/quote/'] };

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export default function middleware(request) {
  const user = process.env.QUOTE_USER || 'admin';
  const pass = process.env.QUOTE_PASSWORD;
  const deny = (status = 401) =>
    new Response('Authentication required', {
      status,
      headers: { 'WWW-Authenticate': 'Basic realm="Quotation", charset="UTF-8"', 'Cache-Control': 'no-store' },
    });
  if (!pass) return deny(401); // fail closed if not configured
  const h = request.headers.get('authorization') || '';
  if (!h.startsWith('Basic ')) return deny();
  let decoded = '';
  try { decoded = atob(h.slice(6)); } catch { return deny(); }
  const i = decoded.indexOf(':');
  if (i < 0) return deny();
  if (safeEqual(decoded.slice(0, i), user) && safeEqual(decoded.slice(i + 1), pass)) return; // continue
  return deny();
}
