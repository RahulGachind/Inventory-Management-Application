# BUILD BASE

FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json .

RUN npm ci

COPY . .

RUN npm run build

# BUILD PRODUCTION

FROM node:20-alpine

ENV NODE_ENV=production

WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json .
COPY --from=builder /app/package-lock.json .

RUN npm ci --omit=dev

RUN mkdir -p /app/logs && chown -R node:node /app/logs

USER node

EXPOSE 3152

CMD [ "npm", "run", "prod" ]