# Сценарии — Telegram-бот: погода в городе

Спека: [02-weather.md](../02-weather.md)

| Актор | Сценарий | Файл |
|---|---|---|
| user | Узнать погоду в городе (`/weather`) — новый | [user/get-weather.md](user/get-weather.md) |
| user | Получить приветствие (`/start`) — изменение: + пример `/weather` | [user/greet-user.md](user/greet-user.md) |
| user | Получить список команд (ответ по умолчанию) — изменение: + `/weather` | [user/get-command-list.md](user/get-command-list.md) |

Без изменений (см. [01-converter](../../01-converter/use-cases/README.md)): `convert-currency`, `edit-sent-message`.
