# Weather Bot — C4 Context

C4 уровень 1 — Context: кто пользуется системой и с какими внешними системами она говорит.
🆕 — фича шуток, спека [04-joke](../specs/04-joke/04-joke.md).

```mermaid
flowchart TB
    user["👤 <b>Пользователь</b><br/><small>Пишет боту в Telegram</small>"]
    dev["👤 <b>Разработчик</b><br/><small>Проверяет, жив ли сервер</small>"]

    bot["<b>Weather Bot</b><br/><small>Отвечает на /ping, /weather &lt;город&gt;,<br/>/convert &lt;сумма&gt; &lt;валюта&gt;, /zogzog,<br/>/pharmacy + геолокация → аптеки рядом,<br/>🆕 /joke [категория] → шутка</small>"]

    telegram["<b>Telegram</b><br/><small>Мессенджер + Bot API</small>"]
    weatherApi["<b>WeatherAPI.com</b><br/><small>Данные о погоде</small>"]
    frankfurter["<b>Frankfurter</b><br/><small>Курсы валют ЕЦБ, без ключа</small>"]
    geoapify["<b>Geoapify</b><br/><small>Аптеки рядом (данные OpenStreetMap), ключ</small>"]
    jokeApi["<b>🆕 JokeAPI</b><br/><small>Шутки на английском, без ключа</small>"]

    user -- "Пишет команды, шлёт геолокацию<br/>[/weather Москва, 📍]" --> telegram
    telegram -- "Вебхук: новые сообщения<br/>[HTTPS POST]" --> bot
    bot -- "Ответы бота<br/>[HTTPS]" --> telegram
    bot -- "Погода по городу<br/>[HTTPS / JSON]" --> weatherApi
    bot -- "Курсы валют<br/>[HTTPS / JSON]" --> frankfurter
    bot -- "Ближайшие аптеки по координатам<br/>[HTTPS / JSON]" --> geoapify
    bot -- "🆕 Случайная безопасная шутка<br/>[HTTPS / JSON]" --> jokeApi
    dev -- "GET /ping<br/>[HTTP]" --> bot

    classDef person fill:#08427b,stroke:#052e56,color:#fff
    classDef system fill:#0b3d6e,stroke:#85bbf0,color:#fff
    classDef ext fill:#4a4a4a,stroke:#999,color:#fff
    class user,dev person
    class bot system
    class telegram,weatherApi,frankfurter,geoapify,jokeApi ext
    %% 🆕 фича шуток (04-joke): зелёная пунктирная рамка — новый блок, зелёная стрелка — новая/изменённая связь
    style jokeApi stroke:#4caf50,stroke-width:3px,stroke-dasharray:5 5
    linkStyle 6 stroke:#4caf50,stroke-width:2px
```

**Легенда:** 🟦 тёмно-синий — человек · 🟦 синий с голубой рамкой — наша система · ⬛ тёмно-серый — внешняя система · 🟩 зелёная пунктирная рамка / 🟩 зелёная стрелка — 🆕 новое (фича шуток).
