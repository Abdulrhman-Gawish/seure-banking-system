FROM node:22-alpine
WORKDIR /app
COPY shared/package*.json ./shared/
RUN cd shared && npm ci --omit=dev
COPY shared ./shared
COPY email-worker/package*.json ./email-worker/
RUN cd email-worker && npm ci --omit=dev
COPY email-worker ./email-worker
WORKDIR /app/email-worker
CMD ["npm", "start"]
