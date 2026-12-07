# Weather Bot — C4 Component (Bot server)

C4 уровень 3 — Component: что внутри Bot server.
Три слоя, стрелки только вниз: presentation → application → adapters.
`config/env.mjs` не нарисован — его читают все слои.

```mermaid
flowchart TB
    telegramIn["<b>Telegram</b><br/><small>Шлёт апдейты</small>"]
    dev["👤 <b>Разработчик</b>"]

    subgraph server["Bot server [Node.js + Hono]"]
        direction TB

        subgraph presentation["PRESENTATION — вход: HTTP, вебхук, команды"]
            httpServer["<b>httpServer</b><br/><small>[Hono app]</small><br/><small>Роуты, 404 / 500, порт</small>"]
            webhookRoutes["<b>telegramWebhookRoutes</b><br/><small>[Hono routes]</small><br/><small>POST /telegram/webhook + проверка секрета</small>"]
            healthRoutes["<b>healthCheckRoutes</b><br/><small>[Hono routes]</small><br/><small>GET /ping</small>"]
            startup["<b>telegramBotStartup</b><br/><small>[При старте]</small><br/><small>Вебхук + меню команд</small>"]
            router["<b>telegramCommandRouter</b><br/><small>[Реестр COMMANDS]</small><br/><small>Апдейт → команда, try/catch для всех команд</small>"]
            weatherCmd["<b>weatherCommand</b><br/><small>/weather &lt;город&gt;</small>"]
            pingCmd["<b>pingCommand</b><br/><small>/ping</small>"]
            convertCmd["<b>convertCommand</b><br/><small>/convert &lt;сумма&gt; &lt;валюта&gt;</small>"]
            zogzogCmd["<b>zogzogCommand</b><br/><small>/zogzog</small>"]
        end

        subgraph application["APPLICATION — логика: что ответить"]
            weatherSvc["<b>weatherCommandService</b><br/><small>Погода, «нет города»</small>"]
            pingSvc["<b>pingCommandService</b><br/><small>Ответ pong</small>"]
            convertSvc["<b>convertCommandService</b><br/><small>Проверка суммы и кода, «нет валюты»</small>"]
            zogzogSvc["<b>zogzogCommandService</b><br/><small>Случайный звук, без повтора подряд</small>"]
            unknownSvc["<b>unknownCommandService</b><br/><small>Список команд</small>"]
            errorSvc["<b>commandErrorService</b><br/><small>«Что-то пошло не так»</small>"]
            setupSvc["<b>telegramBotSetupService</b><br/><small>setWebhook, setMyCommands</small>"]
            healthSvc["<b>healthCheckService</b><br/><small>pong + uptime</small>"]
        end

        subgraph adapters["ADAPTERS — вызовы внешних API"]
            weatherAdapter["<b>weatherApiAdapter</b><br/><small>[fetch]</small><br/><small>current.json?lang=ru</small>"]
            frankfurterAdapter["<b>frankfurterApiAdapter</b><br/><small>[fetch]</small><br/><small>latest?amount&amp;base&amp;symbols</small>"]
            soundLibraryAdapter["<b>zogzogSoundLibraryAdapter</b><br/><small>[fs]</small><br/><small>sounds.json + mp3</small>"]
            telegramAdapter["<b>telegramBotApiAdapter</b><br/><small>[fetch]</small><br/><small>sendMessage, sendAudio (кэш file_id),<br/>setWebhook, setMyCommands</small>"]
        end
    end

    telegramApi["<b>Telegram Bot API</b>"]
    weatherApi["<b>WeatherAPI.com</b>"]
    frankfurter["<b>Frankfurter</b>"]

    %% вход
    telegramIn -- "HTTPS POST" --> httpServer
    dev -- "GET /ping" --> httpServer

    %% presentation
    httpServer -- "/telegram/*" --> webhookRoutes
    httpServer -- "/ping" --> healthRoutes
    httpServer -- "При старте" --> startup
    webhookRoutes -- "Секрет OK" --> router
    startup -- "Меню команд" --> router
    router -- "/weather" --> weatherCmd
    router -- "/ping" --> pingCmd
    router -- "/convert" --> convertCmd
    router -- "/zogzog" --> zogzogCmd

    %% presentation → application
    weatherCmd -- "replyWeather()" --> weatherSvc
    pingCmd -- "replyPong()" --> pingSvc
    convertCmd -- "replyConversion()" --> convertSvc
    zogzogCmd -- "replyRandomSound()" --> zogzogSvc
    router -- "Нет команды" --> unknownSvc
    router -- "Ошибка команды" --> errorSvc
    startup -- "registerWebhook(),<br/>publishCommandMenu()" --> setupSvc
    healthRoutes -- "getStatus()" --> healthSvc

    %% application → adapters
    weatherSvc -- "getCurrentWeather()" --> weatherAdapter
    weatherSvc -- "sendMessage()" --> telegramAdapter
    pingSvc -- "sendMessage()" --> telegramAdapter
    convertSvc -- "convert()" --> frankfurterAdapter
    convertSvc -- "sendMessage()" --> telegramAdapter
    zogzogSvc -- "getAll()" --> soundLibraryAdapter
    zogzogSvc -- "sendAudio()" --> telegramAdapter
    unknownSvc -- "sendMessage()" --> telegramAdapter
    errorSvc -- "sendMessage()" --> telegramAdapter
    setupSvc -- "setWebhook(),<br/>setMyCommands()" --> telegramAdapter

    %% adapters → внешние системы
    weatherAdapter -- "HTTPS / JSON" --> weatherApi
    frankfurterAdapter -- "HTTPS / JSON" --> frankfurter
    telegramAdapter -- "HTTPS" --> telegramApi

    classDef person fill:#08427b,stroke:#052e56,color:#fff
    classDef component fill:#1f4e79,stroke:#85bbf0,color:#fff
    classDef ext fill:#4a4a4a,stroke:#999,color:#fff
    class dev person
    class httpServer,webhookRoutes,healthRoutes,startup,router,weatherCmd,pingCmd,convertCmd,zogzogCmd component
    class weatherSvc,pingSvc,convertSvc,zogzogSvc,unknownSvc,errorSvc,setupSvc,healthSvc component
    class weatherAdapter,frankfurterAdapter,soundLibraryAdapter,telegramAdapter component
    class telegramIn,telegramApi,weatherApi,frankfurter ext
    style server fill:none,stroke:#444,stroke-dasharray:5 5
    style presentation fill:none,stroke:#5d82a8,stroke-width:2px
    style application fill:none,stroke:#5da86b,stroke-width:2px
    style adapters fill:none,stroke:#a8825d,stroke-width:2px
```

**Легенда:** 🟦 тёмно-синий — человек · 🟦 синий с голубой рамкой — компонент · ⬛ тёмно-серый — внешняя система · пунктир — граница контейнера.
