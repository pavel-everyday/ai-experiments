// ─── ADAPTERS LAYER ───────────────────────────────────────────
// Только общение с Telegram Bot API. Никакой логики бота.
export const telegramAdapter = {
  offset: 0, // id следующего апдейта, который мы ещё не видели

  async callApi(method, params = {}) {
    // Токен читаем тут, а не при импорте: .env загружается в index.mjs позже импортов
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) throw new Error('TELEGRAM_BOT_TOKEN не задан в .env');

    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(`${method}: ${data.description}`);
    return data.result;
  },

  // Long polling: Telegram держит запрос до 30 сек, пока нет новых апдейтов.
  // Возвращает сообщения из новых апдейтов и помечает апдейты как обработанные.
  async getMessages() {
    const updates = await this.callApi('getUpdates', { offset: this.offset, timeout: 30 });
    if (updates.length) this.offset = updates.at(-1).update_id + 1;
    return updates.map((u) => u.message).filter(Boolean);
  },

  sendMessage(chatId, text) {
    return this.callApi('sendMessage', { chat_id: chatId, text });
  },
};
