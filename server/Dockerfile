
FROM node:22-bookworm-slim

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY src ./src

RUN mkdir -p storage-data

EXPOSE 5000

CMD ["npm", "start"]
