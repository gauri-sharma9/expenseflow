# Stage 1: Build the React/Vite frontend
FROM node:22-alpine AS client-build

WORKDIR /app/client

COPY client/package.json client/package-lock.json ./
RUN npm ci

COPY client/ ./
RUN npm run build

# Stage 2: Production Express API + built static frontend
FROM node:22-alpine AS runtime

ENV NODE_ENV=production
WORKDIR /app/server

COPY --chown=node:node server/package.json server/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --chown=node:node server/ ./
COPY --chown=node:node --from=client-build /app/client/dist /app/client/dist

USER node

EXPOSE 8080

CMD ["node", "server.js"]
