import { telegramBotApiAdapter } from '../adapters/telegramBotApiAdapter.mjs';

// ─── APPLICATION LAYER ────────────────────────────────────────
// Общий ответ, когда команда упала с непредвиденной ошибкой. Один на все команды.
export const commandErrorService = {
  replyUnexpectedError(chatId) {
    return telegramBotApiAdapter.sendMessage(chatId, '😵 Что-то пошло не так. Попробуйте позже.');
  },
};
