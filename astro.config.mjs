import { defineConfig } from 'astro/config'

// Se publica en https://marchrovira.com (Dokploy, ver Dockerfile). SITE_URL y BASE_PATH
// permiten compilar para otra URL o subruta sin tocar el código.
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://marchrovira.com',
  base: process.env.BASE_PATH ?? '/',
  output: 'static',
  redirects: { '/candil/': '/llibres-coloms/' },
  trailingSlash: 'always',
})
