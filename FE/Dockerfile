FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Rewrite hedefi build sırasında sabitlenir.
ARG API_URL=http://localhost:4000
ENV API_URL=$API_URL
ENV PORT=3000

RUN npm run build

EXPOSE 3000

CMD ["sh", "-c", "npx next start -H 0.0.0.0 -p ${PORT:-3000}"]
