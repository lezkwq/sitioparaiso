import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import { renderizar } from './src/render.ts'

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const deploy = env.SITE_URL || 'https://www.sitioparaisomarituba.com.br'
  let origem = ''
  if (deploy) {
    const url = new URL(deploy)
    if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash || /^(localhost|127\.|\[::1\])/.test(url.hostname)) {
      throw new Error('SITE_URL precisa ser uma origem HTTPS pública sem caminho, credenciais ou parâmetros.')
    }
    origem = url.origin
  }
  const dominioPublico = env.VERCEL_PROJECT_PRODUCTION_URL
  const origemDaPolitica = !env.SITE_URL && dominioPublico ? new URL(`https://${dominioPublico}`).origin : origem
  const indexavel = command === 'build' && Boolean(origem) && env.SITE_INDEXABLE !== 'false' && (!env.VERCEL_ENV || env.VERCEL_ENV === 'production')

  return {
    plugins: [{
      name: 'robots-sitemap',
      generateBundle() {
        const robots = indexavel
          ? 'User-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nSitemap: ' + origem + '/sitemap.xml\n'
          : 'User-agent: *\nDisallow: /\n'
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots })
        if (indexavel) {
          const hoje = new Date().toISOString().slice(0, 10)
          const urls = [origem + '/', origem + '/politica-de-privacidade']
          const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(u => '  <url><loc>' + u + '</loc><lastmod>' + hoje + '</lastmod></url>').join('\n') + '\n</urlset>\n'
          this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
        }
      },
    }, {
      name: 'conteudo-sitio-paraiso',
      transformIndexHtml: {
        order: 'pre',
        handler(html, contexto) {
          const privacidade = contexto.filename.endsWith('politica-de-privacidade.html')
          return renderizar(html, privacidade ? origemDaPolitica : origem, indexavel, privacidade)
        },
      },
    }],
    build: {
      assetsInlineLimit: 0,
      rolldownOptions: {
        input: [
          fileURLToPath(new URL('./index.html', import.meta.url)),
          fileURLToPath(new URL('./politica-de-privacidade.html', import.meta.url)),
        ],
      },
    },
  }
})
