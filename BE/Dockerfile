FROM node:22-alpine AS base
WORKDIR /app
COPY package*.json ./

# Dev bağımlılıkları + Prisma CLI; compose'daki migrate servisi bu aşamayı kullanır.
FROM base AS migrate
RUN npm ci
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN npx prisma generate
CMD ["npx", "prisma", "migrate", "deploy"]

FROM base AS runtime
ENV NODE_ENV=production
RUN npm ci --omit=dev
COPY --from=migrate /app/node_modules/.prisma ./node_modules/.prisma
COPY server.js ./
COPY src ./src
ENV PORT=4000
EXPOSE 4000
USER node
CMD ["node", "server.js"]
