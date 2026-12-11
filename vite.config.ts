import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Replaces %SITE_URL% in index.html with VITE_SITE_URL so share images and canonical links are absolute.
const siteUrlPlugin = (siteUrl: string): Plugin => ({
  name: 'site-url',
  transformIndexHtml: {
    // Run before Vite parses the HTML: a raw "%SITE_URL%" inside an href is a malformed URI to Vite.
    order: 'pre',
    handler(html) {
      if (!siteUrl) {
        // Without a site URL, drop the tags that need an absolute address rather than ship broken ones.
        return html
          .replace(/\s*<meta property="og:url"[^>]*>/, '')
          .replace(/\s*<link rel="canonical"[^>]*>/, '')
          .replace(/%SITE_URL%/g, '')
      }
      return html.replace(/%SITE_URL%/g, siteUrl)
    },
  },
})

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = (env.VITE_SITE_URL ?? '').replace(/\/+$/, '')

  return {
    plugins: [react(), siteUrlPlugin(siteUrl)],
    server: {
      port: 3000,
      open: true,
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    },
  }
})
