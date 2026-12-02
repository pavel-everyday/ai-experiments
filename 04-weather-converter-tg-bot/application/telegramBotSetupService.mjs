import { env } from '../config/env.mjs';
import { telegramBotApiAdapter } from '../adapters/telegramBotApiAdapter.mjs';

// ─── APPLICATION LAYER ────────────────────────────────────────
// Настройка бота при старте: куда слать апдейты + меню команд
export const telegramBotSetupService = {
  // Пустой WEBHOOK_URL = заглушка: вебхук не регистрируем. Возвращает url или ''.
  async registerWebhook() {
    if (!env.webhookUrl) return '';
    await telegramBotApiAdapter.setWebhook(env.webhookUrl, env.telegramWebhookSecret);
    return env.webhookUrl;
  },

  // commandList: [{ command, description }] — список приходит из presentation
  publishCommandMenu(commandList) {
    return telegramBotApiAdapter.setMyCommands(commandList);
  },
};
