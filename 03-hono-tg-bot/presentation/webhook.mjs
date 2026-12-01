import { telegramAdapter } from '../adapters/telegramAdapter.mjs';

// ─── WEBHOOK (presentation) ───────────────────────────────────
// Доставка апдейтов от Telegram. Не бизнес-сценарий.
export const webhook = {
  // Проверка, что запрос правда от Telegram
  isFromTelegram(secret) {
    return secret === process.env.TELEGRAM_WEBHOOK_SECRET;
  },

  // Говорим Telegram, куда слать апдейты.
  // Пустой WEBHOOK_URL = заглушка, пропускаем.
  async setup() {
    const url = process.env.WEBHOOK_URL;

    if (!url) return console.log('WEBHOOK_URL пуст — вебхук не зарегистрирован (заглушка)');

    try {
      await telegramAdapter.setWebhook(url, process.env.TELEGRAM_WEBHOOK_SECRET);
      console.log(`Вебхук: ${url}`);
    } catch (err) {
      console.error('Ошибка setWebhook:', err.message);
    }
  },
};
