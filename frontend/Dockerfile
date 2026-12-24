# ---------- Etapa 1: compilar Angular ----------
FROM node:24-alpine AS build

WORKDIR /app

# Instalar dependencias (cache de capas)
COPY package*.json ./
RUN npm ci

# Copiar fuentes y compilar a dist/frontend/browser
COPY . .
RUN npm run build

# ---------- Etapa 2: servir con nginx ----------
FROM nginx:alpine

# Copiar el build de Angular
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html

# Configuracion de nginx (fallback SPA)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
