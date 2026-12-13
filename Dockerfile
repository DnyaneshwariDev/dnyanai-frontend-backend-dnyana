FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY backend/package*.json ./backend/
RUN cd backend && npm install

COPY . .

RUN npm run build

EXPOSE 7860

CMD ["sh", "-c", "cd backend && PORT=7860 node src/server.js"]