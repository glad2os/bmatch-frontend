FROM node:24-bookworm-slim AS build

WORKDIR /usr/src/app
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG VITE_API_URL=http://localhost:8002
ARG VITE_WS_GAME_URL=ws://localhost:8005
ARG VITE_WS_LOBBY_URL=ws://localhost:8004
ENV VITE_API_URL=$VITE_API_URL VITE_WS_GAME_URL=$VITE_WS_GAME_URL VITE_WS_LOBBY_URL=$VITE_WS_LOBBY_URL

RUN npm run build

# Static files only: no Node, Vite or node_modules in the runtime image.
FROM nginxinc/nginx-unprivileged:1.30-alpine

USER root
# The base image pins nginx (and its dynamic modules) to the version it shipped with, so apk upgrade
# cannot pull nginx security fixes. Take nginx from the same nginx.org repo (its key is already in the
# image; the @nginx tag keeps Alpine's own nginx build out) and drop the modules: nothing loads them.
RUN echo "@nginx https://nginx.org/packages/alpine/v$(cut -d. -f1,2 /etc/alpine-release)/main" >> /etc/apk/repositories \
    && apk del --no-cache nginx-module-geoip nginx-module-image-filter nginx-module-njs nginx-module-xslt \
    && apk add --no-cache nginx@nginx \
    && apk upgrade --no-cache \
    && rm -f /etc/nginx/*.apk-new /etc/nginx/conf.d/*.apk-new
USER 101

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /usr/src/app/dist /usr/share/nginx/html

EXPOSE 5173
HEALTHCHECK --interval=10s --timeout=3s --retries=5 CMD ["wget", "-qO-", "http://127.0.0.1:5173/"]
