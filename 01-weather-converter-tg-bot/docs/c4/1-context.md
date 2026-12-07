# Weather Bot — C4 Context

C4 уровень 1 — Context: кто пользуется системой и с какими внешними системами она говорит.

```mermaid
flowchart TB
    user["👤 <b>Пользователь</b><br/><small>Пишет боту в Telegram</small>"]
    dev["👤 <b>Разработчик</b><br/><small>Проверяет, жив ли сервер</small>"]

    bot["<b>Weather Bot</b><br/><small>Отвечает на /ping, /weather &lt;город&gt;,<br/>/convert &lt;сумма&gt; &lt;валюта&gt;, /zogzog</small>"]

    telegram["<b>Telegram</b><br/><small>Мессенджер + Bot API</small>"]
    weatherApi["<b>WeatherAPI.com</b><br/><small>Данные о погоде</small>"]
    frankfurter["<b>Frankfurter</b><br/><small>Курсы валют ЕЦБ, без ключа</small>"]

    user -- "Пишет команды<br/>[/weather Москва]" --> telegram
    telegram -- "Вебхук: новые сообщения<br/>[HTTPS POST]" --> bot
    bot -- "Ответы бота<br/>[HTTPS]" --> telegram
    bot -- "Погода по городу<br/>[HTTPS / JSON]" --> weatherApi
    bot -- "Конвертация в USD<br/>[HTTPS / JSON]" --> frankfurter
    dev -- "GET /ping<br/>[HTTP]" --> bot

    classDef person fill:#08427b,stroke:#052e56,color:#fff
    classDef system fill:#0b3d6e,stroke:#85bbf0,color:#fff
    classDef ext fill:#4a4a4a,stroke:#999,color:#fff
    class user,dev person
    class bot system
    class telegram,weatherApi,frankfurter ext
```

**Легенда:** 🟦 тёмно-синий — человек · 🟦 синий с голубой рамкой — наша система · ⬛ тёмно-серый — внешняя система.
