FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run migrate || true
EXPOSE 4000
CMD ["npm","start"]
