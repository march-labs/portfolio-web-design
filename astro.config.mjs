import { defineConfig } from 'astro/config'

// Por defecto, GitHub Pages (tests y CI). La imagen Docker de Dokploy compila con
// SITE_URL=https://marchrovira.com y BASE_PATH=/ (ver Dockerfile).
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://march-labs.github.io',
  base: process.env.BASE_PATH ?? '/portfolio-web-design',
  output: 'static',
  trailingSlash: 'always',
})
