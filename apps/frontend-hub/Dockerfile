# The docs hub: a static site behind nginx.
# Build from the repository root:  docker build -f apps/frontend-hub/Dockerfile .
# The hub reads files from all over the repo (READMEs, docs/, the demo's recipes), so the context
# is the whole repo (see .dockerignore). Links to the other sites are set at build time.
ARG NODE_IMAGE=node:24-alpine
ARG NGINX_IMAGE=nginx:1.27-alpine

FROM ${NODE_IMAGE} AS builder
ARG VITE_STORYBOOK_URL
ARG VITE_DEMO_URL
ARG VITE_REPOSITORY_URL
WORKDIR /app
RUN npm install -g pnpm@12.18.0

COPY . .
RUN pnpm install --frozen-lockfile --ignore-scripts --filter @bonyad/frontend-hub...
RUN pnpm --filter @bonyad/frontend-hub build

FROM ${NGINX_IMAGE}
COPY apps/frontend-hub/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/apps/frontend-hub/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
