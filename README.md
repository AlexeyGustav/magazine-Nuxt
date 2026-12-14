# magazine-Nuxt

Учебный интернет-магазин на Nuxt 4: каталог с фильтрами, корзина в реальном времени, авторизация, оформление заказа и админ-панель.

## Быстрый старт

1. Клонируйте репозиторий:
   ```bash
   git clone https://github.com/AlexeyGustav/magazine-Nuxt.git
   cd magazine-Nuxt
   ```

2. Скопируйте файл окружения и заполните переменные .env:
   ```bash
   cp .env.example .env
   ```

3. Установите зависимости и запустите проект:
   ```bash
   npm install
   npm run dev
   ```

Приложение откроется по адресу `http://localhost:3000`.

## Переменные окружения

| Переменная | Обязательная | Описание |
| :--- | :---: | :--- |
| `NUXT_APP_SECRET` | Да | Ключ шифрования сессионной cookie |
| `NUXT_ADMIN_EMAIL` | Да | Email администратора (создаётся на старте сервера) |
| `NUXT_ADMIN_PASSWORD` | Да | Пароль администратора |

## Полезные команды

- `npm run dev` — запуск в режиме разработки на `http://localhost:3000`
- `npm run build` — сборка продакшен-версии
- `npm run preview` — локальный просмотр продакшен-сборки
- `npm run test` — прогон юнит-тестов (пока тестов нет)

## Структура проекта

```text
├── app/            # Клиентское приложение: страницы, компоненты, сторы, стили
├── server/         # Nitro: GraphQL, REST (auth/admin), WebSocket-корзина
│   ├── utils/      # cart.ts, userStore.ts, requireAdmin.ts (проверка роли admin)
│   └── ...
├── shared/         # Общие типы клиента и сервера
├── public/         # Статика (favicon, robots.txt)
├── nuxt.config.ts  # Конфигурация Nuxt
├── .env.example    # Пример конфигурации окружения
└── README.md       # Обзор и инструкция по запуску
```
