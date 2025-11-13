# Backend Server Dockerfile - Node.js + Express
FROM node:20-alpine

# Установка рабочей директории
WORKDIR /usr/src/app

# Копирование package.json и package-lock.json
COPY package*.json ./

# Установка зависимостей
RUN npm install

# Копирование всех файлов приложения
COPY . .

# Создание директории для загрузок
RUN mkdir -p uploads

# Открыть порт 4000
EXPOSE 4000

# Запуск сервера в dev режиме
CMD ["npm", "run", "dev"]
