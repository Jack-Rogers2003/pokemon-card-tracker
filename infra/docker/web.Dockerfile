FROM node:26-alpine AS build
RUN npm install -g pnpm@10.12.1
WORKDIR /repo
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/web/package.json apps/web/package.json
RUN pnpm install --frozen-lockfile
COPY apps/web apps/web
ARG VITE_API_URL=http://localhost:8000
ARG VITE_IMAGE_BASE_URL=http://localhost:8000/images
ENV VITE_API_URL=$VITE_API_URL VITE_IMAGE_BASE_URL=$VITE_IMAGE_BASE_URL
RUN pnpm --filter @card-tracker/web build

FROM nginx:alpine
COPY infra/docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/web/dist /usr/share/nginx/html
EXPOSE 80
