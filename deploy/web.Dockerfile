# Image "web": build frontend React (npm run build) lalu sajikan dengan nginx.
# Dibangun otomatis oleh: docker compose up -d --build   (tidak perlu Node.js di laptop).

# Tahap 1: build. Debian slim (bukan Alpine) supaya biner native Vite/Tailwind/TypeScript cocok.
FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# Tahap 2: hanya hasil build + konfigurasi nginx.
FROM nginx:1.27-alpine
# Template diisi saat start (envsubst bawaan image nginx) -> /etc/nginx/conf.d/default.conf.
COPY deploy/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
