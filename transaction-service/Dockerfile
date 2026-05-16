FROM node:22-alpine
WORKDIR /app
COPY shared/package*.json ./shared/
RUN cd shared && npm ci --omit=dev
COPY shared ./shared
COPY transaction-service/package*.json ./transaction-service/
RUN cd transaction-service && npm ci --omit=dev
COPY transaction-service ./transaction-service
WORKDIR /app/transaction-service
RUN npx prisma generate
EXPOSE 3003
CMD ["sh", "-c", "npx prisma db push && npm start"]
