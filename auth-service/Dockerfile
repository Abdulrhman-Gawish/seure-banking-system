FROM node:22-alpine
WORKDIR /app
COPY shared/package*.json ./shared/
RUN cd shared && npm ci --omit=dev
COPY shared ./shared
COPY auth-service/package*.json ./auth-service/
RUN cd auth-service && npm ci --omit=dev
COPY auth-service ./auth-service
WORKDIR /app/auth-service
RUN npx prisma generate
EXPOSE 3000
CMD ["sh", "-c", "npx prisma db push && npm start"]
