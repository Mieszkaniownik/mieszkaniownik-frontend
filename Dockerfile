FROM node:20.19.0-alpine@sha256:8bda036ddd59ea51a23bc1a1035d3b5c614e72c01366d989f4120e8adca196d4 AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

ARG VITE_API_BASE_URL=http://localhost:5001

ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

RUN npm run build

FROM nginx:1.27-alpine@sha256:65645c7bb6a0661892a8b03b89d0743208a18dd2f3f17a54ef4b76fb8e2f2a10

COPY --from=builder /app/dist /usr/share/nginx/html

# Rendered by nginx's entrypoint (envsubst) with CSP_CONNECT_SRC substituted.
COPY nginx.conf /etc/nginx/templates/default.conf.template

# Comma/space separated list of origins the SPA may call (default: same-origin + any https).
# Tighten to your API origin, e.g. "https://api.example.com".
ENV CSP_CONNECT_SRC="'self' https:"

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
