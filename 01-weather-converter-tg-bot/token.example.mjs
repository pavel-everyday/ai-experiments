// Секреты. Скопировать в token.mjs (он в .gitignore).
// Приоритет выше .env: что задано здесь — берётся отсюда, остальное — из .env.
// Ненужные ключи можно удалить.
export default {
  TELEGRAM_BOT_TOKEN: 'your-token-from-BotFather',
  TELEGRAM_WEBHOOK_SECRET: 'your-random-secret',
  WEATHER_API_KEY: 'your-weatherapi-key',
  GEOAPIFY_API_KEY: 'your-geoapify-key',
};
