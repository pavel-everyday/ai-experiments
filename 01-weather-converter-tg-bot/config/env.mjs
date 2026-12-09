// ─── CONFIG (не слой) ─────────────────────────────────────────
// Единственное место, где читаем секреты и настройки. Любой слой может импортировать.
// Порядок: token.mjs (в первую очередь) → process.env (.env, фоллбек).
// Геттеры: читаем в момент вызова, а не при импорте (.env грузится позже импортов).
const REQUIRED = ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_WEBHOOK_SECRET', 'WEATHER_API_KEY'];
// GEOAPIFY_API_KEY необязателен (spec 03-pharmacy NFR-4): без него бот работает, /pharmacy отвечает «сервис недоступен»

// token.mjs необязателен (в .gitignore). Нет файла → берём только из .env
let tokens = {};
try {
  tokens = (await import('../token.mjs')).default ?? {};
} catch (err) {
  if (err.code !== 'ERR_MODULE_NOT_FOUND') throw err;
}

function read(name) {
  return tokens[name] || process.env[name];
}

export const env = {
  checkRequired() {
    for (const name of REQUIRED) {
      if (!read(name)) throw new Error(`${name} не задан ни в token.mjs, ни в .env`);
    }
  },

  get telegramBotToken() { return read('TELEGRAM_BOT_TOKEN'); },
  get telegramWebhookSecret() { return read('TELEGRAM_WEBHOOK_SECRET'); },
  // Пусто = заглушка, вебхук не регистрируем
  get webhookUrl() { return read('WEBHOOK_URL') || ''; },
  get weatherApiKey() { return read('WEATHER_API_KEY'); },
  // Необязателен: может быть undefined
  get geoapifyApiKey() { return read('GEOAPIFY_API_KEY'); },
  get port() { return Number(read('PORT')) || 3000; },
};
