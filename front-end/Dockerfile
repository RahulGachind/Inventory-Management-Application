# BUILD BASE

FROM node:20-alpine AS builder

WORKDIR /app

ARG VITE_API_BASE_URL
# ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

COPY package*.json .

RUN npm ci

COPY . .

RUN npm run build

# BUILD PRODUCTION

FROM node:20-alpine

RUN npm i -g serve

WORKDIR /app

COPY --from=builder /app/dist ./dist

USER node

EXPOSE 3512

CMD [ "serve", "-s", "dist" , "-l", "3512"]