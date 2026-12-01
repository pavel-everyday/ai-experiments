// ─── ADAPTERS LAYER ───────────────────────────────────────────
// Только общение с Telegram Bot API. Никакой логики бота.
export const telegramAdapter = {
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

  // Говорим Telegram слать апдейты POST-запросом на url.
  // secret Telegram вернёт в заголовке X-Telegram-Bot-Api-Secret-Token.
  setWebhook(url, secret) {
    return this.callApi('setWebhook', { url, secret_token: secret });
  },

  // Распаковка апдейта из вебхука: достаём сообщение (или undefined)
  getMessage(update) {
    return update?.message;
  },

  sendMessage(chatId, text) {
    return this.callApi('sendMessage', { chat_id: chatId, text });
  },
};
