import { telegramAdapter } from '../adapters/telegramAdapter.mjs';

// ─── APPLICATION LAYER ────────────────────────────────────────
// Логика бота: какие апдейты брать и что отвечать.
export const applicationLayer = {
  offset: 0, // id следующего апдейта, который мы ещё не видели

  // Забирает новые апдейты и возвращает только текстовые сообщения
  async getNewMessages() {
    const updates = await telegramAdapter.getUpdates(this.offset);
    const messages = [];

    for (const update of updates) {
      this.offset = update.update_id + 1; // помечаем апдейт как обработанный
      const msg = update.message;
      if (msg?.text) messages.push(msg);
    }
    return messages;
  },

  // Бизнес-правило: повторяем текст пользователя
  async replyTo(msg) {
    const reply = `ха-ха я повторяю за тобой: ${msg.text}`;
    await telegramAdapter.sendMessage(msg.chat.id, reply);
  },
};
