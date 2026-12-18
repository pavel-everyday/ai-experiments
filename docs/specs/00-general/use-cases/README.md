# Сценарии — общие (для всех фич бота)

Спеки: [01-converter.md](../../01-converter/01-converter.md), [02-weather.md](../../02-weather/02-weather.md), [03-pharmacy.md](../../03-pharmacy/03-pharmacy.md), [04-joke.md](../../04-joke/04-joke.md), [05-dog.md](../../05-dog/05-dog.md)

| Актор | Сценарий | Файл |
|---|---|---|
| user | Получить приветствие (`/start`) | [user/greet-user.md](user/greet-user.md) |
| user | Получить список команд (ответ по умолчанию) | [user/get-command-list.md](user/get-command-list.md) |
| user | Отредактировать отправленное сообщение (бот молчит) | [user/edit-sent-message.md](user/edit-sent-message.md) |

Новая команда → добавить её в `greet-user` (пример) и `get-command-list` (список).
