import { telegramAdapter } from '../adapters/telegramAdapter.mjs';
import { sleep } from '../utils/sleep.mjs';

// ─── APPLICATION LAYER ────────────────────────────────────────
// Логика бота: какие апдейты брать и что отвечать.
export const applicationLayer = {
  // Бизнес-правило: отвечаем только на текстовые сообщения.
  // Возвращает сообщение или null, если отвечать не надо.
  getMessageToReply(update) {
    const msg = telegramAdapter.getMessage(update);
    return msg?.text ? msg : null;
  },

  // Бизнес-правило: повторяем текст пользователя через 5 сек
  async replyTo(msg) {
    const reply = `ха-ха я повторяю за тобой: ${msg.text}`;
    await sleep(5000);
    await telegramAdapter.sendMessage(msg.chat.id, reply);
  },
};
