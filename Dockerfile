# Imagen de la web para Dokploy: compila con Node 24 y sirve el estático (dist/) con nginx.
# Argumento de compilación (Dokploy → Build Args):
#   SITE_URL      URL pública final (canónicas). Por defecto https://marchrovira.com
#   BASE_PATH     ruta base. Por defecto / (GitHub Pages usaba /portfolio-web-design)
# Variable en tiempo de ejecución (Dokploy → Environment):
#   X_ROBOTS_TAG  vacío en producción; "noindex, nofollow" en copias de prueba/staging.
# Las PUBLIC_* de Astro también son de compilación: añadirlas como ARG/ENV aquí si se usan.

FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ARG SITE_URL=https://marchrovira.com
ARG BASE_PATH=/
ENV SITE_URL=${SITE_URL} \
    BASE_PATH=${BASE_PATH} \
    ASTRO_TELEMETRY_DISABLED=1
RUN npm run build

FROM nginx:1.29-alpine
ENV X_ROBOTS_TAG=""
COPY deploy/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY deploy/nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
