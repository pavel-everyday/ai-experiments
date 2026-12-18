# Weather Bot — C4 Container

C4 уровень 2 — Container: из чего состоит система.
🆕 — фича фото собаки, спека [05-dog](../specs/05-dog/05-dog.md). Новых контейнеров нет: фото собак живёт в том же Bot server, ключ не нужен.

```mermaid
flowchart TB
    user["👤 <b>Пользователь</b><br/><small>Пишет боту в Telegram</small>"]
    dev["👤 <b>Разработчик</b><br/><small>Проверяет сервер</small>"]

    telegram["<b>Telegram</b><br/><small>Bot API</small>"]
    tunnel["<b>Публичный HTTPS</b><br/><small>Туннель до локальной машины (cloudflared)<br/>или хостинг (Render)</small>"]
    weatherApi["<b>WeatherAPI.com</b><br/><small>current.json</small>"]
    frankfurter["<b>Frankfurter</b><br/><small>api.frankfurter.dev/v2/rate</small>"]
    geoapify["<b>Geoapify Places</b><br/><small>api.geoapify.com/v2/places</small>"]
    jokeApi["<b>JokeAPI</b><br/><small>v2.jokeapi.dev/joke</small>"]
    dogApi["<b>🆕 Dog CEO</b><br/><small>dog.ceo/api/breeds/image/random</small>"]

    subgraph botSystem["Weather Bot"]
        server["<b>Bot server</b><br/><small>[Node.js 24, Hono]</small><br/><small>HTTP-сервер + логика бота, 3 слоя</small>"]
        env[("<b>.env</b><br/><small>[Файл]</small><br/><small>Токен, секрет вебхука, <br/>ключи WeatherAPI и Geoapify</small>")]
        sounds[("<b>assets/zogzog-sounds</b><br/><small>[mp3 + sounds.json]</small><br/><small>Звуки для /zogzog</small>")]
    end

    user -- "Команды" --> telegram
    telegram -- "POST /telegram/webhook<br/>[HTTPS]" --> tunnel
    tunnel -- "Проксирует<br/>[HTTP :PORT]" --> server
    server -- "sendMessage, sendAudio, sendVenue, 🆕 sendPhoto,<br/>setWebhook, setMyCommands<br/>[HTTPS]" --> telegram
    server -- "Текущая погода<br/>[HTTPS / JSON]" --> weatherApi
    server -- "Курс валют<br/>[HTTPS / JSON]" --> frankfurter
    server -- "5 ближайших аптек<br/>[HTTPS / JSON]" --> geoapify
    server -- "Случайная шутка<br/>[HTTPS / JSON]" --> jokeApi
    server -- "🆕 Случайное фото собаки<br/>[HTTPS / JSON]" --> dogApi
    server -- "Читает при старте" --> env
    server -- "Читает mp3" --> sounds
    dev -- "GET /ping<br/>[HTTP]" --> server

    classDef person fill:#08427b,stroke:#052e56,color:#fff
    classDef container fill:#1f4e79,stroke:#85bbf0,color:#fff
    classDef ext fill:#4a4a4a,stroke:#999,color:#fff
    class user,dev person
    class server,env,sounds container
    class telegram,tunnel,weatherApi,frankfurter,geoapify,jokeApi,dogApi ext
    style botSystem fill:none,stroke:#444,stroke-dasharray:5 5
    %% 🆕 фича фото собаки (05-dog): зелёная пунктирная рамка — новый блок, зелёная стрелка — новая/изменённая связь
    style dogApi stroke:#4caf50,stroke-width:3px,stroke-dasharray:5 5
    linkStyle 3,8 stroke:#4caf50,stroke-width:2px
```

**Легенда:** 🟦 тёмно-синий — человек · 🟦 синий с голубой рамкой — контейнер (цилиндр = хранилище) · ⬛ тёмно-серый — внешняя система · пунктир — граница системы · 🟩 зелёная пунктирная рамка / 🟩 зелёная стрелка — 🆕 новое (фича фото собаки).
