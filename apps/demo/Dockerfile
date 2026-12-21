# The demo panel: a static site behind nginx. It runs on its MSW mock API in the browser, so no
# backend is needed. Serve it at the root of its own host (the service worker's scope is `/`).
# Build from the repository root:  docker build -f apps/demo/Dockerfile .
ARG NODE_IMAGE=node:24-alpine
ARG NGINX_IMAGE=nginx:1.27-alpine

FROM ${NODE_IMAGE} AS builder
WORKDIR /app
RUN npm install -g pnpm@12.18.0

COPY . .
RUN pnpm install --frozen-lockfile --ignore-scripts --filter @bonyad/demo...
RUN pnpm --filter @bonyad/demo build

FROM ${NGINX_IMAGE}
COPY apps/demo/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/apps/demo/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
