# Weather Converter Telegram Bot

Telegram-бот на вебхуках. HTTP-сервер — Hono (`@hono/node-server`), Node 24+, ES-модули `.mjs`.

Пакетный менеджер: только pnpm (версия — `packageManager` в `package.json`), не npm/yarn. Установка: `pnpm install`.
Запуск: `pnpm start` (или `pnpm dev`). `pnpm tunnel` — публичный HTTPS через cloudflared.
Проверка: `pnpm lint` (ESLint, в т. ч. regex только в константе `*_REGEX`). После правок кода — запускать.
Секреты/переменные: `.env` (пример `.env.example`), грузится флагом `--env-file` в скриптах `package.json`. Все обязательны, кроме `GEOAPIFY_API_KEY`: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `WEBHOOK_URL`, `PORT`, `WEATHER_API_KEY` (weatherapi.com), `GEOAPIFY_API_KEY` (geoapify.com, необязателен: без него `/pharmacy` отвечает «сервис недоступен»).

Деплой: Render, все настройки в `render.yaml` (не в UI). Старт — скрипт `start:render`. Секреты — Secret File `.env` в Dashboard → `/etc/secrets/.env`. `PORT` Render задаёт сам, `WEBHOOK_URL` собирает `start:render` из `RENDER_EXTERNAL_URL`. Специфику Render в код не тащить. Версия Node — `NODE_VERSION` в `render.yaml`.

Роуты: `GET /ping`, `GET /health` (статус + минуты со старта), `POST /telegram/webhook`. Команды бота: `/start` — приветствие, `/convert <сумма> <из валюты> <в валюту>` (frankfurter.dev v2, без ключа), `/weather <город>` (weatherapi.com), `/pharmacy` — просит геолокацию; любое сообщение с геолокацией → 5 ближайших аптек + venue (Geoapify Places), `/joke [категория]` — шутка (JokeAPI, без ключа), `/dog` — случайное фото собаки (Dog CEO, без ключа), `/ping`, `/zogzog` — случайный смешной звук из Warcraft (`assets/zogzog-sounds/`, новый звук = mp3 + строка в `sounds.json`). Неизвестная команда, обычный текст, стикер → «Рад буду помочь, выбери команду» + список (spec FR-4).

## Архитектура: Separation of Concerns + 3 слоя (без инверсии зависимостей)

Импорты идут только вниз, слой вызывает слой ниже напрямую по импорту. Перепрыгивать слои нельзя.

```
index.mjs → presentation → application → adapters
                 ↘             ↓            ↙
                       config/ (не слой, импортирует любой)
```

```
config/config.mjs                                 единственное место, где читаем process.env (.env)
presentation/
  http-server/httpServer.mjs                      обвязка Hono: группы роутов, 404, порт
  http-server/healthCheckRoutes.mjs               GET /ping, GET /health
  telegram-webhook/telegramWebhookRoutes.mjs      POST /telegram/webhook → command router
  telegram-webhook/verifyTelegramSecretMiddleware.mjs  проверка секрета Telegram
  telegram-webhook/telegramBotStartup.mjs         при старте: вебхук + меню команд, логи
  telegram-commands/telegramCommandRouter.mjs     апдейт → команда → отправка ответа, реестр COMMANDS
  telegram-commands/<name>Command.mjs             одна команда: name, description, handle()
  telegram-presenters/<name>Presenter.mjs         результат сервиса → ответ { text } / { audio } / { venue } / { photo, fallback } / { messages: [...] }
  telegram-bot-api/telegramBotApiClient.mjs       fetch к Telegram Bot API (выход бота)
application/<name>Service.mjs                     логика: что произошло (данные + код ошибки), без текста
adapters/<service>Client.mjs                      fetch к внешнему API, без логики бота
adapters/<name>Repository.mjs                     чтение файлов, без логики бота
assets/                                           статические файлы (звуки), не код
```

| Слой | Отвечает за | Не делает |
|---|---|---|
| `presentation` | HTTP-роуты, middleware, разбор апдейта и команды, тексты ответов (`*Presenter`), отправка в Telegram (`telegramBotApiClient`), `console.log`, перехват ошибок | не вызывает adapters |
| `application` | бизнес-логика: что произошло, какие данные получить → `{ ok, ... }` / `{ ok: false, error }` | не формирует текст, не знает Telegram, не пишет в консоль, не знает HTTP/Hono |
| `adapters` | `fetch`, URL, токен, ошибки внешнего API, чтение файлов | никакой логики бота, ничего про Telegram |

Диаграммы C4 (Markdown + Mermaid): `docs/c4/1-context.md`, `2-container.md`, `3-component.md`. Новый компонент/команда → обновить `3-component.md`.

## Как добавить команду

1. `application/<name>CommandService.mjs` — логика, возвращает `{ ok, ... }` / `{ ok: false, error }`.
2. `presentation/telegram-presenters/<name>Presenter.mjs` — `present(result)` → `{ text }`, `{ audio }`, `{ venue }`, `{ photo, fallback }` (`fallback` — ответ, если Telegram не принял фото) или `{ messages: [...] }` (несколько сообщений). У `{ text }` есть флаги `requestLocationButton` / `removeKeyboard`.
3. `presentation/telegram-commands/<name>Command.mjs` — `{ name, usage?, description, handle(message, args) }`: сервис → presenter → вернуть ответ. `usage` (`<город>`) и `description` видны в ответе по умолчанию и в меню Telegram.
4. Добавить в `COMMANDS` в `telegramCommandRouter.mjs`. Меню в Telegram обновится само при старте.
5. Новый внешний API → `adapters/<service>Client.mjs` (пример: `weatherApiClient.mjs`), файлы → `adapters/<name>Repository.mjs`.

## Ошибки команд

```
adapter: бросает Error, в err.code / err.status — код ошибки API
   ↓
application (*CommandService): ожидаемые ошибки (нет города) → { ok: false, error: 'LOCATION_NOT_FOUND' }
                               сервис недоступен → { ok: false, error: 'SERVICE_UNAVAILABLE', cause } (если по спеке свой текст)
                               остальное → throw дальше
   ↓
*Command: SERVICE_UNAVAILABLE → console.error(cause)
   ↓
*Presenter: код ошибки → понятный текст
   ↓
telegramCommandRouter: try/catch вокруг команды и отправки → лог + commandErrorPresenter
```

В командах свой try/catch для непредвиденных ошибок не писать — их ловит router.

## Правила

- **Именование «кричащее»**: имя папки и файла сразу говорит, что внутри (`telegram-commands/`, `telegram-presenters/`, `pingCommand.mjs`, `healthCheckService.mjs`). Папки — kebab-case, файлы — camelCase с суффиксом роли: `*Routes`, `*Middleware`, `*Command`, `*Presenter`, `*Service`, `*Client`, `*Repository`.
- **Одна папка = одна роль**: в папке только файлы с одним суффиксом (исключение: `telegramCommandRouter` в `telegram-commands/`). Новая роль → новая папка.
- **Один шаблон для всех ответов**: любой ответ, даже тривиальный (`/ping`, неизвестная команда, ошибка), идёт `*Service` → `*Presenter.present(result)` → router. Сервис без логики не удалять.
- `present(result)` всегда принимает результат своего сервиса и строит ответ из него.
- Неизменные таблицы и карты (тексты ошибок, форматтеры) — константы на уровне модуля, не внутри функции.
- **Без усложнений**: модуль = объект-литерал с методами (`export const xxx = { ... }`). Без классов, интерфейсов, DI, фабрик.
- Секреты и настройки (`process.env`) читать только через `config/config.mjs`.
- Вебхук отвечает 200 сразу, обработку не ждём — иначе Telegram пришлёт апдейт повторно.
- Общие хелперы без логики бота — `utils/`, один файл на хелпер.
- Комментарии в коде — на русском, кратко.
- Мессенджер пока только Telegram. Абстракцию «под любой мессенджер» не делать.

## Drift: расхождения кода со спекой

Имплементация по спеке → **всегда** создавать `docs/specs/<фича>/drift.md`, даже если расхождений нет (тогда в «Открытые» — «Нет.»).

- Всё, что в коде сделано не так, как в спеке, или чего в спеке нет → строка в «Открытые». Самому не решать: разбираем вместе с пользователем.
- Решённое → в «Решённые»: «код под спеку» или «спеку под код» (и тогда поправить спеку).
- Всё решено → пользователь решает, удалять ли файл.

```markdown
# Drift — расхождения кода со спекой <фича>

Спека: [<фича>.md](<фича>.md)

## Открытые

| # | Где в спеке | Спека | Код (файл) | Почему так |
|---|---|---|---|---|

## Решённые

| # | Где в спеке | Было в коде | Решение |
|---|---|---|---|
```
