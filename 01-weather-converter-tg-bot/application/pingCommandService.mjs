import { telegramBotApiAdapter } from '../adapters/telegramBotApiAdapter.mjs';

// ─── APPLICATION LAYER ────────────────────────────────────────
// Логика команды /ping: что ответить
export const pingCommandService = {
  replyPong(chatId) {
    return telegramBotApiAdapter.sendMessage(chatId, 'pong 🏓');
  },
};
