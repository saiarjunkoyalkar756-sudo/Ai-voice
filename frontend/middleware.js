export const config = {
  matcher: ['/', '/index.html', '/middleware.js'],
};

const HOST_ROOT_MAP = {
  'app.voicelyai.in': '/client-crm',
  'crm.voicelyai.in': '/client-crm',
  'clients.voicelyai.in': '/client-crm',
  'billing.voicelyai.in': '/client-crm?tab=billing',
  'admin.voicelyai.in': '/admin',
  'status.voicelyai.in': '/status',
  'support.voicelyai.in': '/support',
  'partners.voicelyai.in': '/partners',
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
