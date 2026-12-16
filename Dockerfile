FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

ENV NODE_ENV=production \
    API_HOST=0.0.0.0 \
    PORT=3001 \
    API_STORE_PATH=/data/auth.sqlite

EXPOSE 3001

CMD ["npm", "run", "api"]
