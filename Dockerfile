FROM node:24-alpine

WORKDIR /usr/src/app

EXPOSE 3000

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

RUN ls

CMD ["npm", "run", "start"]