# JobbyHand, фронтенд

Агрегатор разовых услуг: объявления с Авито, Профи.ру и Яндекс Услуг в одной смете.

## Запуск

```bash
npm install
npm run dev        # http://localhost:5173, работает на моках MSW
npm run build      # tsc -b && vite build
npm run lint       # oxlint
npm run test       # vitest
```

Бэкенд: Fastify + Postgres в `../backend`. В dev все `/api/*` по умолчанию отвечает MSW (`src/mocks`). Настоящий API включается через `.env`:

```bash
cp .env.example .env
# VITE_MOCK=0
# VITE_API_URL=/api
```

Прокси `/api` на `http://localhost:3000` настроен в `vite.config.ts` (переопределяется переменной `VITE_API_PROXY_TARGET`). Бэкенд для этого должен быть запущен и применены миграции.

## Весь стек в Docker

Из корня репозитория:

```bash
docker compose up --build
```

Поднимаются Postgres, API и этот фронтенд на nginx:

| Сервис | Адрес |
| --- | --- |
| фронтенд | http://localhost:8080 |
| API | http://localhost:3000 |
| Postgres | localhost:5434 |

При старте API применяет миграции, создаёт справочники категорий и городов и загружает демо-объявления из `backend/data/listings.manual.json` (`IMPORT_DATA=1` в `docker-compose.yml`).

## Маршруты

| Путь | Страница |
| --- | --- |
| `/` | Каталог всех видов услуг |
| `/category/:id` | Каталог одного вида |
| `/listings/:id` | Карточка объявления, 404/410 внутри маршрута |
| `/about-data` | Как мы считаем цены и рейтинги |
| `/terms`, `/privacy` | Условия и политика |
| `/ui-kit` | Дизайн-система, только в dev |

## Устройство

- `src/app/` — роутер, layout, провайдеры.
- `src/api/` — типы, `fetch`-клиент с `ApiError`, функции эндпоинтов.
- `src/features/` — запросы TanStack Query, каталог (фильтры, таблица, пагинация), ценник.
- `src/pages/` — страницы и их CSS-модули.
- `src/styles/` — `tokens.css`, `base.css`, `ui.css`: вся дизайн-система.
- `src/mocks/` — MSW-хендлеры и 25 тестовых объявлений.
- `src/lib/` — форматирование, мета.

Фильтры каталога живут в URL. Контракт API описан в `opencode/api-contract.yaml`, план — в `opencode/План-сайта.md`.

## Правила дизайна

Бумага `#FFFFF0`, чернила `#303841`, подписи `#3A4750`, акцент `#BE3144`. Акцент означает только выход на площадку, ошибки набираются чернилами. Piazzolla в заголовках, Golos Text в тексте, табличные цифры. Цвета и отступы только через переменные из `tokens.css`.
