FROM node:22-alpine
WORKDIR /app
COPY shared/package*.json ./shared/
RUN cd shared && npm ci --omit=dev
COPY shared ./shared
COPY user-service/package*.json ./user-service/
RUN cd user-service && npm ci --omit=dev
COPY user-service ./user-service
WORKDIR /app/user-service
RUN npx prisma generate
EXPOSE 3001
CMD ["sh", "-c", "npx prisma db push && npm start"]
