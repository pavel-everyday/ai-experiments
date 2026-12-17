// ─── CONFIG (не слой) ─────────────────────────────────────────
// Единственное место, где читаем настройки из process.env. Любой слой может импортировать.
// .env грузит Node до запуска кода (флаг --env-file в package.json), поэтому читаем сразу при импорте.
// Все значения обязательны, кроме OPTIONAL: нет значения → падаем при старте.
// GEOAPIFY_API_KEY необязателен (spec 03-pharmacy NFR-4): без него бот работает, /pharmacy отвечает «сервис недоступен»
const OPTIONAL = ['GEOAPIFY_API_KEY'];

function read(name) {
  const value = process.env[name];
  if (!value && !OPTIONAL.includes(name)) throw new Error(`${name} не задан в .env`);
  return value;
}

export const config = {
  // ─── Секреты: не логировать ───
  telegramBotToken: read('TELEGRAM_BOT_TOKEN'),
  telegramWebhookSecret: read('TELEGRAM_WEBHOOK_SECRET'),
  weatherApiKey: read('WEATHER_API_KEY'),
  // Необязателен: может быть undefined
  geoapifyApiKey: read('GEOAPIFY_API_KEY'),

  // ─── Конфиг: не секретно, зависит от окружения ───
  webhookUrl: read('WEBHOOK_URL'),
  port: Number(read('PORT')),
};
