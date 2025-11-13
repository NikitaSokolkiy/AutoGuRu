# Frontend Client Dockerfile - React + Vite
FROM node:20-alpine

# Установка рабочей директории
WORKDIR /usr/src/client

# Копирование package.json и package-lock.json
COPY package*.json ./

# Установка зависимостей
RUN npm install

# Копирование всех файлов приложения
COPY . .

# Открыть порт 5173 (Vite dev server)
EXPOSE 5173

# Запуск Vite dev server
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
