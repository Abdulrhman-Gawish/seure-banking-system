FROM node:22-alpine
WORKDIR /app
COPY shared/package*.json ./shared/
RUN cd shared && npm ci --omit=dev
COPY shared ./shared
COPY account-service/package*.json ./account-service/
RUN cd account-service && npm ci --omit=dev
COPY account-service ./account-service
WORKDIR /app/account-service
RUN npx prisma generate
EXPOSE 3002
CMD ["sh", "-c", "npx prisma db push && npm start"]
