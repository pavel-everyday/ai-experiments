# Weather Converter Telegram Bot

Telegram-бот на вебхуках. HTTP-сервер — Hono (`@hono/node-server`), Node 20.12+, ES-модули `.mjs`.

Запуск: `npm start` (или `npm run dev`). `npm run tunnel` — публичный HTTPS через cloudflared.
Секреты/переменные: `token.mjs` (пример `token.example.mjs`, в приоритете) → `.env` (пример `.env.example`, фоллбек). Имена ключей одинаковые: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `WEBHOOK_URL` (пусто = вебхук не регистрируется), `PORT`, `WEATHER_API_KEY` (weatherapi.com).

Роуты: `GET /ping`, `POST /telegram/webhook`. Команды бота: `/ping`, `/weather <город>` (weatherapi.com), `/convert <сумма> <валюта>` → USD (frankfurter.dev, без ключа), `/zogzog` — случайный смешной звук из Warcraft (`assets/zogzog-sounds/`, новый звук = mp3 + строка в `sounds.json`). Неизвестная команда → список доступных.

## Архитектура: Separation of Concerns + 3 слоя (без инверсии зависимостей)

Импорты идут только вниз, слой вызывает слой ниже напрямую по импорту. Перепрыгивать слои нельзя.

```
index.mjs → presentation → application → adapters
                 ↘             ↓            ↙
                       config/ (не слой, импортирует любой)
```

```
config/env.mjs                                    единственное место, где читаем token.mjs и process.env
presentation/
  http-server/httpServer.mjs                      обвязка Hono: группы роутов, 404, порт
  http-server/healthCheckRoutes.mjs               GET /ping
  telegram-webhook/telegramWebhookRoutes.mjs      POST /telegram/webhook → command router
  telegram-webhook/verifyTelegramSecretMiddleware.mjs  проверка секрета Telegram
  telegram-webhook/telegramBotStartup.mjs         при старте: вебхук + меню команд, логи
  telegram-commands/telegramCommandRouter.mjs     апдейт → команда, реестр COMMANDS
  telegram-commands/<name>Command.mjs             одна команда: name, description, handle()
application/<name>Service.mjs                     логика: что ответить, что сделать
adapters/<service>Adapter.mjs                     fetch к внешнему API / чтение файлов, без логики бота
assets/                                           статические файлы (звуки), не код
```

| Слой | Отвечает за | Не делает |
|---|---|---|
| `presentation` | HTTP-роуты, middleware, разбор апдейта Telegram и команды, `console.log`, перехват ошибок | не формирует текст ответа, не вызывает адаптеры |
| `application` | бизнес-логика: что ответить, какие данные получить | не пишет в консоль, не знает HTTP/Hono и формат API |
| `adapters` | `fetch`, URL, токен, ошибки внешнего API | никакой логики бота |

Диаграммы C4 (PlantUML, C4-PlantUML): `docs/c4/1-context.puml`, `2-container.puml`, `3-component.puml`. Новый компонент/команда → обновить `3-component.puml`.

## Как добавить команду

1. `application/<name>CommandService.mjs` — логика ответа.
2. `presentation/telegram-commands/<name>Command.mjs` — `{ name, description, handle(message, args) }`, вызывает сервис.
3. Добавить в `COMMANDS` в `telegramCommandRouter.mjs`. Меню в Telegram обновится само при старте.
4. Новый внешний API → новый `adapters/<service>Adapter.mjs` (пример: `weatherApiAdapter.mjs`).

## Ошибки команд

```
adapter: бросает Error, в err.code — код ошибки API
   ↓
application (*CommandService): ожидаемые ошибки (нет города) → понятный ответ пользователю
                               остальное → throw дальше
   ↓
telegramCommandRouter: try/catch вокруг любой команды → лог + commandErrorService.replyUnexpectedError()
```

В командах свой try/catch для непредвиденных ошибок не писать — их ловит router.

## Правила

- **Именование «кричащее»**: имя папки и файла сразу говорит, что внутри (`telegram-commands/`, `pingCommand.mjs`, `healthCheckService.mjs`). Папки — kebab-case, файлы — camelCase с суффиксом роли: `*Routes`, `*Middleware`, `*Command`, `*Service`, `*Adapter`.
- **Без усложнений**: модуль = объект-литерал с методами (`export const xxx = { ... }`). Без классов, интерфейсов, DI, фабрик.
- Секреты (`token.mjs`, `process.env`) читать только через `config/env.mjs` (геттеры): `.env` грузится в `index.mjs` после всех `import`.
- Вебхук отвечает 200 сразу, обработку не ждём — иначе Telegram пришлёт апдейт повторно.
- Общие хелперы без логики бота — `utils/`, один файл на хелпер.
- Комментарии в коде — на русском, кратко.
- Мессенджер пока только Telegram. Абстракцию «под любой мессенджер» не делать.
