// Cloudflare Pages Function — gera o sitemap dinamicamente
// Só entram os edifícios publicados no CRM.
export async function onRequest(context) {
  const { SUPABASE_URL, SUPABASE_ANON } = context.env;
  const BASE = 'https://apartamentosemcapao.com.br';

  const r = await fetch(
    `${SUPABASE_URL}/rest/v1/edificios?select=slug,atualizado_em&publicado=eq.true`,
    { headers: { apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}` } }
  );
  const edificios = r.ok ? await r.json() : [];

  const fixas = [
    { loc: '/',                  pri: '1.0', freq: 'daily'  },
    { loc: '/edificios',         pri: '0.9', freq: 'daily'  },
    { loc: '/bairro/navegantes', pri: '0.8', freq: 'weekly' },
    { loc: '/bairro/centro',     pri: '0.8', freq: 'weekly' },
    { loc: '/bairro/zona-nova',  pri: '0.8', freq: 'weekly' },
  ];

  const url = (loc, pri, freq, lastmod) =>
    `  <url>
    <loc>${BASE}${loc}</loc>${lastmod ? `\n    <lastmod>${lastmod.split('T')[0]}</lastmod>` : ''}
    <changefreq>${freq}</changefreq>
    <priority>${pri}</priority>
  </url>`;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${fixas.map(f => url(f.loc, f.pri, f.freq)).join('\n')}
${edificios.map(e => url(`/edificio/${e.slug}`, '0.8', 'weekly', e.atualizado_em)).join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600'
    }
  });
}
