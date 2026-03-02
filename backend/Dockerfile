# Stage 1: build
FROM node:18-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --production
COPY . .

# Stage 2: production
FROM node:18-alpine
# create non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
WORKDIR /app
COPY --from=builder /app .

# install curl for healthcheck
RUN apk add --no-cache curl

ENV PORT=3000
# DB env variables will be set via compose
EXPOSE ${PORT}

USER appuser

HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD ["/bin/sh", "-c", "curl -f http://localhost:${PORT}/health || exit 1"]

CMD ["npm", "start"]