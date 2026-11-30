# Simple Telegram Bot

Echo-бот на чистом Node.js (20.12+, ES-модули `.mjs`, без зависимостей). Long polling через `fetch` к Telegram Bot API.

Запуск: `node index.mjs`. Токен — `TELEGRAM_BOT_TOKEN` в `.env` (пример в `.env.example`).

## Архитектура: три слоя

Код разделён по принципу трёхслойной архитектуры и Separation of Concerns.

```
index.mjs                              точка входа: загрузка .env, проверка токена, start()
presentation/presentationLayer.mjs     как бот работает снаружи
application/applicationLayer.mjs       что бот делает (логика)
adapters/telegramAdapter.mjs           как бот говорит с внешним миром
```

Импорты идут только вниз:

```
index → presentation → application → adapters
```

### Что куда класть

| Слой | Отвечает за | Пример | Не делает |
|---|---|---|---|
| `presentation` | цикл опроса, `console.log`, обработка ошибок, паузы (`sleep`), лимит частоты запросов | `presentationLayer.start()` | не формирует текст ответа, не вызывает `fetch` и адаптеры |
| `application` | бизнес-правила: какие апдейты брать, `offset`, фильтрация, текст ответа | `getNewMessages()`, `replyTo(msg)` | не пишет в консоль, не знает URL и формат запросов API |
| `adapters` | вызовы внешних API (`fetch`, URL, токен, JSON, ошибки API) | `getUpdates(offset)`, `sendMessage(chatId, text)` | не содержит логики бота |

Проверочный вопрос для нового кода:
- меняет поведение/ответы бота → `application`
- новый внешний сервис или метод API → `adapters`
- меняет запуск, цикл, логи, вывод → `presentation`

Пример: новая команда `/start` — правило в `applicationLayer`; если нужен новый метод Telegram API — добавить метод в `telegramAdapter`; presentation не меняется.

## Правила стиля

- **Без усложнений.** Каждый слой — простой объект-литерал с методами (`export const xxxLayer = { ... }`). Никаких классов, интерфейсов, DI-контейнеров, фабрик, абстрактных базовых сущностей.
- Слой вызывает только слой ниже, напрямую по импорту. Перепрыгивать слои нельзя (presentation → adapters запрещено).
- Состояние слоя (например `offset`) — поле объекта этого слоя.
- Новый внешний сервис = новый файл в `adapters/` (например `adapters/openaiAdapter.mjs`), а не новый слой.
- Хелперы держать в том слое, где они используются (например `sleep` в presentation).
- `process.env` не читать на уровне модуля при импорте: в ES-модулях все `import` выполняются раньше `process.loadEnvFile()` в `index.mjs`. Читать переменные внутри функций.
- Комментарии в коде — на русском, кратко.
