# --- etapa de build ---
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

# --- etapa de execução ---
FROM node:22-alpine AS producao
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/.sequelizerc ./.sequelizerc
COPY --from=build /app/database ./database
EXPOSE 3000
USER node
CMD ["node", "dist/main.js"]
