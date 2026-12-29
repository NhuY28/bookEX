FROM node:22-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --include=dev

COPY . .
# The browser always uses the frontend origin; Nginx proxies /api at runtime.
RUN VITE_API_BASE_URL=/api npm run build

FROM nginx:1.28-alpine AS runtime

ENV PORT=8080 \
    BACKEND_SCHEME=http \
    BACKEND_HOST=backend:10000 \
    NGINX_ENVSUBST_FILTER="^(PORT|BACKEND_SCHEME|BACKEND_HOST)$"

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/healthz" || exit 1

CMD ["nginx", "-g", "daemon off;"]
