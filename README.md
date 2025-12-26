Bookly — Сервис онлайн-записи
Веб-приложение для онлайн-записи на услуги (парикмахерские, спа, массаж и т.д.)

Установка и запуск
1. Клонируйте репозиторий

git clone https://github.com/asd80-80/-bookly-online-booking.git
cd bookly-online-booking

2. Запустите Backend сервер
cd backend
npm install
node index.js

3. Запустите Frontend
cd frontend
npm install
npm run dev

4. Откройте в браузере
Frontend: http://localhost:5173
Backend API: http://localhost:3000

Тестовые пользователи

Администратор:
-Email: admin@bookly.com
-Пароль: admin123

Клиент:
-Email: user@bookly.com  
-Пароль: user123

Описание реализованного функционала
Работает почти все кроме админ панели, не получается зайти в профиль,хотя для этого всё есть 