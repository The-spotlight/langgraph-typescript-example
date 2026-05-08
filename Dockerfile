# LangGraph + TypeScript 示例 - 遵循 user_rule.md Docker 规范
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm config set registry https://registry.npmmirror.com
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# 运行阶段
FROM node:20-alpine
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm config set registry https://registry.npmmirror.com
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist

ENTRYPOINT ["node", "dist/index.js"]
