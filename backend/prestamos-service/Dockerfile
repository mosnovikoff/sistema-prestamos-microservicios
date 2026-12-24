FROM node:24-alpine

WORKDIR /app

# Instalar dependencias primero (cache de capas)
COPY package*.json ./
RUN npm ci

# Copiar el codigo y compilar NestJS
COPY . .
RUN npm run build

EXPOSE 3003
CMD ["node", "dist/main"]
