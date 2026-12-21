export const config = {
  matcher: [
    '/',
    '/index.html',
    '/login',
    '/login.html',
    '/admin',
    '/admin/:path*',
    '/crm',
    '/crm/:path*',
    '/client-crm',
    '/client-crm/:path*',
    '/solutions',
    '/solutions/',
    '/pricing',
    '/pricing/',
    '/security',
    '/security/',
    '/blog',
    '/blog/',
    '/about',
    '/about/',
    '/contact',
    '/contact/',
    '/customers',
    '/customers/',
    '/privacy',
    '/privacy/',
    '/terms',
    '/terms/',
    '/middleware.js',
  ],
};

const CUSTOMER_HOSTS = new Set([
  'app.voicelyai.in',
  'crm.voicelyai.in',
  'clients.voicelyai.in',
  'billing.voicelyai.in',
  'app.voicely.in',
  'crm.voicely.in',
]);

const ADMIN_HOSTS = new Set(['admin.voicelyai.in', 'admin.voicely.in']);

const HOST_ROOT_MAP = {
  'app.voicelyai.in': '/client-crm',
  'crm.voicelyai.in': '/client-crm',
  'clients.voicelyai.in': '/client-crm',
  'billing.voicelyai.in': '/client-crm?tab=billing',
  'app.voicely.in': '/client-crm',
  'crm.voicely.in': '/client-crm',
  'admin.voicelyai.in': '/admin',
  'admin.voicely.in': '/admin',
  'status.voicelyai.in': '/status',
  'support.voicelyai.in': '/support',
  'partners.voicelyai.in': '/partners',
};

export default function middleware(request) {
  const reqUrl = new URL(request.url);
  const path = reqUrl.pathname;
  if (path === '/middleware.js') {
    return new Response('Not Found', { status: 404 });
  }

  const hostHeader = request.headers.get('host') || '';
  const host = hostHeader.split(':')[0].toLowerCase();

  // Strict Admin Host Isolation
  if (ADMIN_HOSTS.has(host)) {
    if (path === '/crm' || path.startsWith('/crm/') || path === '/client-crm' || path.startsWith('/client-crm/')) {
      return Response.redirect(new URL('/', request.url), 307);
    }
    if (path === '/login' || path === '/login.html') {
      return new Response(null, {
        headers: { 'x-middleware-rewrite': new URL('/admin/login', request.url).toString() },
      });
    }
    if (path === '/' || path === '/index.html' || path === '/admin' || path === '/admin/') {
      return new Response(null, {
        headers: { 'x-middleware-rewrite': new URL('/admin', request.url).toString() },
      });
    }
    return new Response(null, { headers: { 'x-middleware-next': '1' } });
  }

  // Strict Customer Host Isolation
  if (CUSTOMER_HOSTS.has(host)) {
    if (path === '/admin' || path.startsWith('/admin/')) {
      return new Response('403 Forbidden: Admin Dashboard is only available at https://admin.voicelyai.in', {
        status: 403,
        headers: { 'content-type': 'text/plain; charset=utf-8' },
      });
    }
    if (path === '/' || path === '/index.html') {
      const target = HOST_ROOT_MAP[host] || '/client-crm/index.html';
      return new Response(null, {
        headers: { 'x-middleware-rewrite': new URL(target, request.url).toString() },
      });
    }
    return new Response(null, { headers: { 'x-middleware-next': '1' } });
  }

  // Other mapped hosts (status, support, partners)
  if (path === '/' || path === '/index.html') {
    const target = HOST_ROOT_MAP[host];
    if (target) {
      return new Response(null, {
        headers: { 'x-middleware-rewrite': new URL(target, request.url).toString() },
      });
    }
  }

  // Canonical /crm redirect from marketing host to app.voicelyai.in
  if (
    (host === 'voicelyai.in' || host === 'www.voicelyai.in') &&
    (path === '/crm' || path.startsWith('/crm/'))
  ) {
    return Response.redirect(new URL('https://app.voicelyai.in/'), 308);
  }

  // Canonical Framer marketing subpages. Only /solutions intentionally overrides the
  // static directory index so it matches the in-app SPA page. All legal/contact/about/
  // blog/customers/pricing routes must serve the bespoke static HTML pages.
  const CANONICAL_SUBPAGES = new Set([
    '/solutions',
  ]);
  const noSlash = path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
  if (CANONICAL_SUBPAGES.has(noSlash)) {
    if (path !== noSlash) {
      return Response.redirect(new URL(noSlash, request.url), 308);
    }
    return new Response(null, {
      headers: { 'x-middleware-rewrite': new URL(`/subpages${noSlash}`, request.url).toString() },
    });
  }

  return new Response(null, { headers: { 'x-middleware-next': '1' } });
}
