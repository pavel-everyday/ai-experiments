// ─── CONFIG (не слой) ─────────────────────────────────────────
// Единственное место, где читаем process.env. Любой слой может импортировать.
// Геттеры: читаем в момент вызова, а не при импорте (.env грузится позже импортов).
const REQUIRED = ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_WEBHOOK_SECRET', 'WEATHER_API_KEY'];

export const env = {
  checkRequired() {
    for (const name of REQUIRED) {
      if (!process.env[name]) throw new Error(`${name} не задан в .env`);
    }
  },

  get telegramBotToken() { return process.env.TELEGRAM_BOT_TOKEN; },
  get telegramWebhookSecret() { return process.env.TELEGRAM_WEBHOOK_SECRET; },
  // Пусто = заглушка, вебхук не регистрируем
  get webhookUrl() { return process.env.WEBHOOK_URL || ''; },
  get weatherApiKey() { return process.env.WEATHER_API_KEY; },
  get port() { return Number(process.env.PORT) || 3000; },
};
