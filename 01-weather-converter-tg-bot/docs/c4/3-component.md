# Weather Bot — C4 Component (Bot server)

C4 уровень 3 — Component: что внутри Bot server.
Три слоя, стрелки только вниз, без исключений: presentation → application → adapters.
Любой ответ идёт одинаково: `*Command / router → *Service (данные + код ошибки) → *Presenter (текст / audio) → router → telegramBotApiClient`.
Telegram = UI бота: вход (вебхук), команды, тексты и выход (`telegramBotApiClient`) живут в presentation, каждый в своей папке. Application и adapters про Telegram не знают.
`config/env.mjs` не нарисован — его читают все слои.
🆕 — по спеке [03-pharmacy](../specs/03-pharmacy/03-pharmacy.md), в коде пока нет. Имена — по правилам CLAUDE.md («Как добавить команду»).

```mermaid
flowchart TB
    telegramIn["<b>Telegram</b><br/><small>Шлёт апдейты</small>"]
    dev["👤 <b>Разработчик</b>"]

    subgraph server["Bot server [Node.js + Hono]"]
        direction TB

        subgraph presentation["PRESENTATION — Telegram UI: вход (вебхук), команды, тексты, выход (Bot API)"]
            subgraph pHttp["http-server/ · telegram-webhook/ — вход"]
                httpServer["<b>httpServer</b><br/><small>[Hono app]</small><br/><small>Роуты, 404 / 500, порт</small>"]
                webhookRoutes["<b>telegramWebhookRoutes</b><br/><small>[Hono routes]</small><br/><small>POST /telegram/webhook + проверка секрета</small>"]
                healthRoutes["<b>healthCheckRoutes</b><br/><small>[Hono routes]</small><br/><small>GET /ping</small>"]
                startup["<b>telegramBotStartup</b><br/><small>[При старте]</small><br/><small>Вебхук (пустой URL = пропуск) + меню команд</small>"]
            end
            subgraph pCommands["telegram-commands/ — команды"]
                startCmd["<b>startCommand</b><br/><small>/start</small>"]
            router["<b>telegramCommandRouter</b><br/><small>[Реестр COMMANDS]</small><br/><small>Апдейт → команда → отправка ответа, try/catch.<br/>Не команда / стикер → ответ по умолчанию; edited_message → тишина.<br/>🆕 Геолокация → pharmacyCommand</small>"]
                pingCmd["<b>pingCommand</b><br/><small>/ping</small>"]
                weatherCmd["<b>weatherCommand</b><br/><small>/weather &lt;город&gt;</small>"]
                convertCmd["<b>convertCommand</b><br/><small>/convert &lt;сумма&gt; &lt;валюта&gt;</small>"]
                zogzogCmd["<b>zogzogCommand</b><br/><small>/zogzog</small>"]
                pharmacyCmd["<b>🆕 pharmacyCommand</b><br/><small>/pharmacy → просьба о геолокации,<br/>📍 → поиск аптек</small>"]
            end
            subgraph pPresenters["telegram-presenters/ — тексты ответов"]
                startPresenter["<b>startPresenter</b><br/><small>Имя → приветствие + примеры</small>"]
            pingPresenter["<b>pingPresenter</b><br/><small>→ «pong 🏓»</small>"]
                weatherPresenter["<b>weatherPresenter</b><br/><small>Результат → текст погоды</small>"]
                convertPresenter["<b>convertPresenter</b><br/><small>Результат / код ошибки → текст</small>"]
                zogzogPresenter["<b>zogzogPresenter</b><br/><small>Звук → audio + подпись</small>"]
                pharmacyPresenter["<b>🆕 pharmacyPresenter</b><br/><small>Кнопка 📍 / список аптек: м/км, адрес, 📞,<br/>🕒 часы пн–вс, атрибуция + venue ближайшей</small>"]
                unknownPresenter["<b>unknownCommandPresenter</b><br/><small>→ «Рад буду помочь, выбери команду» + список</small>"]
                errorPresenter["<b>commandErrorPresenter</b><br/><small>→ «😵 Что-то пошло не так»</small>"]
            end
            subgraph pBotApi["telegram-bot-api/ — выход"]
                telegramClient["<b>telegramBotApiClient</b><br/><small>[fetch]</small><br/><small>sendMessage (🆕 + кнопка геолокации), sendAudio (кэш file_id),<br/>🆕 sendVenue, setWebhook, setMyCommands</small>"]
            end
        end

        subgraph application["APPLICATION — логика: что произошло (данные + код ошибки)"]
            startSvc["<b>startCommandService</b><br/><small>getGreeting() → { ok, name }</small>"]
            pingSvc["<b>pingCommandService</b><br/><small>getPong() → { ok }</small>"]
            weatherSvc["<b>weatherCommandService</b><br/><small>getWeather() → { ok, weather } / LOCATION_NOT_FOUND, SERVICE_UNAVAILABLE</small>"]
            convertSvc["<b>convertCommandService</b><br/><small>convert() → { ok, result, rate, date } / INVALID_REQUEST, CURRENCY_NOT_FOUND, SERVICE_UNAVAILABLE</small>"]
            zogzogSvc["<b>zogzogCommandService</b><br/><small>pickSound({ chatId }) → { ok, sound }, без повтора подряд</small>"]
            pharmacySvc["<b>🆕 pharmacyCommandService</b><br/><small>getLocationRequest({ chatType }) → { ok, canAskLocation }<br/>findNearby({ lat, lon }) → { ok, pharmacies } / NOT_FOUND, SERVICE_UNAVAILABLE</small>"]
            unknownSvc["<b>unknownCommandService</b><br/><small>getUnknown() → { commands }</small>"]
            errorSvc["<b>commandErrorService</b><br/><small>getUnexpectedError() → { error: UNEXPECTED }</small>"]
            healthSvc["<b>healthCheckService</b><br/><small>pong + uptime</small>"]
        end

        subgraph adapters["ADAPTERS — внешние данные для логики бота"]
            weatherClient["<b>weatherApiClient</b><br/><small>[fetch]</small><br/><small>current.json?lang=ru</small>"]
            frankfurterClient["<b>frankfurterApiClient</b><br/><small>[fetch]</small><br/><small>v2/rate/{из}/{в}</small>"]
            soundRepo["<b>zogzogSoundRepository</b><br/><small>[fs]</small><br/><small>sounds.json + mp3</small>"]
            geoapifyClient["<b>🆕 geoapifyApiClient</b><br/><small>[fetch]</small><br/><small>v2/places?categories=healthcare.pharmacy<br/>&amp;bias=proximity:lon,lat&amp;limit=5</small>"]
        end
    end

    telegramApi["<b>Telegram Bot API</b>"]
    weatherApi["<b>WeatherAPI.com</b>"]
    frankfurter["<b>Frankfurter</b>"]
    geoapify["<b>🆕 Geoapify Places</b>"]

    %% вход
    telegramIn -- "HTTPS POST" --> httpServer
    dev -- "GET /ping" --> httpServer

    %% presentation
    httpServer -- "/telegram/*" --> webhookRoutes
    httpServer -- "/ping" --> healthRoutes
    httpServer -- "При старте" --> startup
    webhookRoutes -- "Секрет OK" --> router
    startup -- "Меню команд" --> router
    router -- "/start" --> startCmd
    router -- "/ping" --> pingCmd
    router -- "/weather" --> weatherCmd
    router -- "/convert" --> convertCmd
    router -- "/zogzog" --> zogzogCmd
    router -- "/pharmacy, 📍 геолокация" --> pharmacyCmd
    startCmd -- "present(): результат → текст" --> startPresenter
    pingCmd -- "present(): результат → текст" --> pingPresenter
    weatherCmd -- "present(): результат → текст" --> weatherPresenter
    convertCmd -- "present(): результат → текст" --> convertPresenter
    zogzogCmd -- "present(): звук → audio" --> zogzogPresenter
    pharmacyCmd -- "present(): аптеки → текст + venue" --> pharmacyPresenter
    router -- "нет команды: present()" --> unknownPresenter
    router -- "ошибка: present()" --> errorPresenter

    %% выход в Telegram — внутри presentation
    router -- "sendMessage(),<br/>sendAudio(), 🆕 sendVenue()" --> telegramClient
    startup -- "setWebhook(),<br/>setMyCommands()" --> telegramClient

    %% presentation → application
    startCmd -- "getGreeting()" --> startSvc
    pingCmd -- "getPong()" --> pingSvc
    weatherCmd -- "getWeather()" --> weatherSvc
    convertCmd -- "convert()" --> convertSvc
    zogzogCmd -- "pickSound()" --> zogzogSvc
    pharmacyCmd -- "getLocationRequest(),<br/>findNearby()" --> pharmacySvc
    router -- "Нет команды: getUnknown()" --> unknownSvc
    router -- "Ошибка команды: getUnexpectedError()" --> errorSvc
    healthRoutes -- "getStatus()" --> healthSvc

    %% application → adapters
    weatherSvc -- "getCurrentWeather()" --> weatherClient
    convertSvc -- "getRate()" --> frankfurterClient
    zogzogSvc -- "getAll()" --> soundRepo
    pharmacySvc -- "getNearbyPharmacies()" --> geoapifyClient

    %% → внешние системы
    weatherClient -- "HTTPS / JSON" --> weatherApi
    frankfurterClient -- "HTTPS / JSON" --> frankfurter
    geoapifyClient -- "HTTPS / JSON" --> geoapify
    telegramClient -- "HTTPS" --> telegramApi

    classDef person fill:#08427b,stroke:#052e56,color:#fff
    classDef component fill:#1f4e79,stroke:#85bbf0,color:#fff
    classDef ext fill:#4a4a4a,stroke:#999,color:#fff
    class dev person
    class httpServer,webhookRoutes,healthRoutes,startup,router,startCmd,pingCmd,weatherCmd,convertCmd,zogzogCmd,pharmacyCmd,telegramClient component
    class startPresenter,pingPresenter,weatherPresenter,convertPresenter,zogzogPresenter,pharmacyPresenter,unknownPresenter,errorPresenter component
    class startSvc,pingSvc,weatherSvc,convertSvc,zogzogSvc,pharmacySvc,unknownSvc,errorSvc,healthSvc component
    class weatherClient,frankfurterClient,soundRepo,geoapifyClient component
    class telegramIn,telegramApi,weatherApi,frankfurter,geoapify ext
    style server fill:none,stroke:#444,stroke-dasharray:5 5
    style presentation fill:none,stroke:#5d82a8,stroke-width:2px
    style application fill:none,stroke:#5da86b,stroke-width:2px
    style adapters fill:none,stroke:#a8825d,stroke-width:2px
    style pHttp fill:none,stroke:#5d82a8,stroke-dasharray:3 3
    style pCommands fill:none,stroke:#5d82a8,stroke-dasharray:3 3
    style pPresenters fill:none,stroke:#5d82a8,stroke-dasharray:3 3
    style pBotApi fill:none,stroke:#5d82a8,stroke-dasharray:3 3
    %% 🆕 по спеке 03-pharmacy: зелёная пунктирная рамка — новый блок, зелёная стрелка — новая/изменённая связь
    style pharmacyCmd stroke:#4caf50,stroke-width:3px,stroke-dasharray:5 5
    style pharmacyPresenter stroke:#4caf50,stroke-width:3px,stroke-dasharray:5 5
    style pharmacySvc stroke:#4caf50,stroke-width:3px,stroke-dasharray:5 5
    style geoapifyClient stroke:#4caf50,stroke-width:3px,stroke-dasharray:5 5
    style geoapify stroke:#4caf50,stroke-width:3px,stroke-dasharray:5 5
    linkStyle 12,18,21,28,35,38 stroke:#4caf50,stroke-width:2px
```

**Легенда:** 🟦 тёмно-синий — человек · 🟦 синий с голубой рамкой — компонент · ⬛ тёмно-серый — внешняя система · пунктир — граница контейнера · 🟩 зелёная пунктирная рамка / 🟩 зелёная стрелка — 🆕 новое по спеке, кода пока нет.

## Открытые вопросы
- Сейчас router берёт имя команды из `message.text`. У геолокации текста нет, поэтому до разбора текста нужна проверка `message.location` (и `message.venue` при выборе места на карте) → `pharmacyCommand`.
- `sendReply` знает только `{ text }` и `{ audio }`. Для аптек нужны `{ text, keyboard }` (кнопка 📍) и два сообщения подряд (список + venue). Какой формат ответа presenter-а выбрать: `{ messages: [...] }` или `{ text, venue }`?
- Перевод часов (`Mo-Fr` → `пн–пт`), формат м/км и короткий адрес — это тексты, поэтому они в `pharmacyPresenter`. Если правил станет много, можно вынести в `utils/`.
