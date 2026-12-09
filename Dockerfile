FROM node:22-alpine AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat openssl
COPY package*.json ./
COPY prisma ./prisma
RUN npm ci --legacy-peer-deps

FROM node:22-alpine AS build
WORKDIR /app
RUN apk add --no-cache openssl
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate && npm run build

FROM node:22-alpine AS run
WORKDIR /app
RUN apk add --no-cache openssl
ENV NODE_ENV=production PORT=3000
COPY --from=build /app ./
RUN mkdir -p /app/uploads
EXPOSE 3000
# Apply migrations, seed categories (idempotent; demo users are skipped in production), then start.
CMD ["sh", "-c", "npx prisma migrate deploy && npx prisma db seed && npm start"]
