export const config = {
  matcher: ['/', '/index.html', '/middleware.js'],
};

const HOST_ROOT_MAP = {
  'app.voicelyai.in': '/login',
  'crm.voicelyai.in': '/client-crm',
  'admin.voicelyai.in': '/admin',
  'clients.voicelyai.in': '/client-crm',
};

export default function middleware(request) {
  const reqUrl = new URL(request.url);
  if (reqUrl.pathname === '/middleware.js') {
    return new Response('Not Found', { status: 404 });
  }
  const hostHeader = request.headers.get('host') || '';
  const host = hostHeader.split(':')[0].toLowerCase();
  const target = HOST_ROOT_MAP[host];
  if (!target) {
    return new Response(null, {
      headers: { 'x-middleware-next': '1' },
    });
  }
  const dest = new URL(target, request.url);
  return new Response(null, {
    headers: { 'x-middleware-rewrite': dest.toString() },
  });
}
