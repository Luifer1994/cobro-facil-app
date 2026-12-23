# syntax=docker/dockerfile:1
# La app web (Vue) para producción: build estático servido por nginx. Las VITE_* se hornean en el build
# (las pasa .github/workflows/publish.yml).

ARG NODE_VERSION=24

FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /app

ARG VITE_API_URL
ARG VITE_NATIVE_API_URL
ARG VITE_REVERB_APP_KEY=
ARG VITE_REVERB_HOST=
ARG VITE_REVERB_PORT=443
ARG VITE_REVERB_SCHEME=https
ARG VITE_PUSH_PLATFORMS=android,ios
ARG VITE_SUPPORT_WHATSAPP=
ARG VITE_CAPAWESOME_APP_ID=
ARG VITE_STORE_BUILD=false
ARG VITE_OSRM_URL=https://router.project-osrm.org/route/v1/driving

ENV VITE_API_URL=$VITE_API_URL \
    VITE_NATIVE_API_URL=$VITE_NATIVE_API_URL \
    VITE_REVERB_APP_KEY=$VITE_REVERB_APP_KEY \
    VITE_REVERB_HOST=$VITE_REVERB_HOST \
    VITE_REVERB_PORT=$VITE_REVERB_PORT \
    VITE_REVERB_SCHEME=$VITE_REVERB_SCHEME \
    VITE_PUSH_PLATFORMS=$VITE_PUSH_PLATFORMS \
    VITE_SUPPORT_WHATSAPP=$VITE_SUPPORT_WHATSAPP \
    VITE_CAPAWESOME_APP_ID=$VITE_CAPAWESOME_APP_ID \
    VITE_STORE_BUILD=$VITE_STORE_BUILD \
    VITE_OSRM_URL=$VITE_OSRM_URL

COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS production
COPY --from=build /app/dist /usr/share/nginx/html
COPY docker/nginx/default.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
