# Static Storybook behind nginx.
# Build from the repository root:  docker build -f apps/storybook/Dockerfile .
ARG NODE_IMAGE=node:24-alpine
ARG NGINX_IMAGE=nginx:1.27-alpine

FROM ${NODE_IMAGE} AS builder
WORKDIR /app
RUN npm install -g pnpm@12.18.0

COPY . .
RUN pnpm install --frozen-lockfile --ignore-scripts --filter @bonyad/storybook...
RUN pnpm --filter @bonyad/storybook build

FROM ${NGINX_IMAGE}
COPY --from=builder /app/apps/storybook/storybook-static /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
