import { defineConfig, loadEnv } from 'vite'
import { renderizar } from './src/render.ts'

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const deploy = env.SITE_URL || (env.VERCEL_URL ? `https://${env.VERCEL_URL}` : '')
  let origem = ''
  if (deploy) {
    const url = new URL(deploy)
    if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash || /^(localhost|127\.|\[::1\])/.test(url.hostname)) {
      throw new Error('SITE_URL precisa ser uma origem HTTPS pública sem caminho, credenciais ou parâmetros.')
    }
    origem = url.origin
  }
  const indexavel = command === 'build' && Boolean(origem) && env.SITE_INDEXABLE === 'true' && (!env.VERCEL_ENV || env.VERCEL_ENV === 'production')

  return {
    plugins: [{
      name: 'conteudo-sitio-paraiso',
      transformIndexHtml: { order: 'pre', handler: html => renderizar(html, origem, indexavel) },
    }],
    build: { assetsInlineLimit: 0 },
  }
})
