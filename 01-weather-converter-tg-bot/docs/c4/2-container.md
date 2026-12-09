# Weather Bot — C4 Container

C4 уровень 2 — Container: из чего состоит система.
🆕 — по спеке [03-pharmacy](../specs/03-pharmacy/03-pharmacy.md), в коде пока нет. Новых контейнеров нет: аптеки живут в том же Bot server, бот ничего не хранит.

```mermaid
flowchart TB
    user["👤 <b>Пользователь</b><br/><small>Пишет боту в Telegram</small>"]
    dev["👤 <b>Разработчик</b><br/><small>Проверяет сервер</small>"]

    telegram["<b>Telegram</b><br/><small>Bot API</small>"]
    tunnel["<b>Cloudflare Tunnel</b><br/><small>cloudflared, только dev:<br/>публичный HTTPS → localhost</small>"]
    weatherApi["<b>WeatherAPI.com</b><br/><small>current.json</small>"]
    frankfurter["<b>Frankfurter</b><br/><small>api.frankfurter.dev/v2/rate</small>"]
    geoapify["<b>🆕 Geoapify Places</b><br/><small>api.geoapify.com/v2/places</small>"]

    subgraph botSystem["Weather Bot"]
        server["<b>Bot server</b><br/><small>[Node.js 20, Hono]</small><br/><small>HTTP-сервер + логика бота, 3 слоя</small>"]
        env[("<b>token.mjs / .env</b><br/><small>[Файлы]</small><br/><small>Токен, секрет вебхука, ключ WeatherAPI,<br/>🆕 ключ Geoapify. token.mjs в приоритете</small>")]
        sounds[("<b>assets/zogzog-sounds</b><br/><small>[mp3 + sounds.json]</small><br/><small>Звуки для /zogzog</small>")]
    end

    user -- "Команды" --> telegram
    telegram -- "POST /telegram/webhook<br/>[HTTPS]" --> tunnel
    tunnel -- "Проксирует<br/>[HTTP :3000]" --> server
    server -- "sendMessage, sendAudio, 🆕 sendVenue,<br/>setWebhook, setMyCommands<br/>[HTTPS]" --> telegram
    server -- "Текущая погода<br/>[HTTPS / JSON]" --> weatherApi
    server -- "Курс валют<br/>[HTTPS / JSON]" --> frankfurter
    server -- "🆕 5 ближайших аптек<br/>[HTTPS / JSON]" --> geoapify
    server -- "Читает при старте" --> env
    server -- "Читает mp3" --> sounds
    dev -- "GET /ping<br/>[HTTP]" --> server

    classDef person fill:#08427b,stroke:#052e56,color:#fff
    classDef container fill:#1f4e79,stroke:#85bbf0,color:#fff
    classDef ext fill:#4a4a4a,stroke:#999,color:#fff
    class user,dev person
    class server,env,sounds container
    class telegram,tunnel,weatherApi,frankfurter,geoapify ext
    style botSystem fill:none,stroke:#444,stroke-dasharray:5 5
    %% 🆕 по спеке 03-pharmacy: зелёная пунктирная рамка — новый блок, зелёная стрелка — новая/изменённая связь
    style geoapify stroke:#4caf50,stroke-width:3px,stroke-dasharray:5 5
    linkStyle 3,6 stroke:#4caf50,stroke-width:2px
```

**Легенда:** 🟦 тёмно-синий — человек · 🟦 синий с голубой рамкой — контейнер (цилиндр = хранилище) · ⬛ тёмно-серый — внешняя система · пунктир — граница системы · 🟩 зелёная пунктирная рамка / 🟩 зелёная стрелка — 🆕 новое по спеке, кода пока нет.
