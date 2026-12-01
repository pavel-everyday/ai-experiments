# Hono Telegram Bot

Echo-бот из `01-simple-tg-bot`, но на вебхуках: HTTP-сервер на Hono (`@hono/node-server`), Node 20.12+, ES-модули `.mjs`.

Запуск: `npm start` (или `npm run dev` с автоперезапуском). Переменные — в `.env` (пример в `.env.example`):
- `TELEGRAM_BOT_TOKEN` — токен бота
- `TELEGRAM_WEBHOOK_SECRET` — секрет; Telegram шлёт его в заголовке `X-Telegram-Bot-Api-Secret-Token`
- `WEBHOOK_URL` — публичный HTTPS-адрес `.../telegram/webhook`. Пусто = заглушка, `setWebhook` не вызывается
- `PORT` — порт сервера (по умолчанию 3000)

Роуты: `GET /ping`, `POST /telegram/webhook`.

## Архитектура: три слоя

Те же правила, что в `01-simple-tg-bot/CLAUDE.md` (импорты только вниз, слои — объекты-литералы, без усложнений, комментарии на русском, `process.env` читать только внутри функций).

```
index → presentation/server.mjs ─┬→ presentation/handlers.mjs → application → adapters
                                 └→ presentation/webhook.mjs ──(только setWebhook)──→ adapters
```

| Файл / слой | Отвечает за |
|---|---|
| `presentation/server.mjs` | только обвязка Hono: роут → обработчик, порт, `serve`. Логики нет |
| `presentation/handlers.mjs` | бизнес-сценарии: один метод = один сценарий (`ping`, `echoUserMessage`), `console.log`, ошибки сценария |
| `presentation/webhook.mjs` | доставка: проверка секрета (`isFromTelegram`), регистрация вебхука (`setup`) |
| `application` | на что отвечать, текст ответа, задержка |
| `adapters` | `fetch` к Telegram API, `setWebhook`, распаковка апдейта |

Новый сценарий → новый метод в `handlers.mjs` + строка-роут в `server.mjs`. Нюансы доставки в `handlers.mjs` не класть.

Исключение из правила «presentation → adapters нельзя»: регистрация вебхука — нюанс доставки, не бизнес-сценарий, поэтому `webhook.setup()` вызывает `telegramAdapter.setWebhook()` напрямую. Сценарии из `handlers.mjs` идут только через `application`.

Ответ в вебхуке не ждём (`replyTo` без `await`): Telegram должен сразу получить 200, иначе пришлёт апдейт повторно.
