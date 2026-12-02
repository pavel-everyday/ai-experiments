import { env } from '../config/env.mjs';

// ─── ADAPTERS LAYER ───────────────────────────────────────────
// Только вызовы Telegram Bot API (fetch, URL, токен, ошибки API). Логики бота нет.
export const telegramBotApiAdapter = {
  async callApi(method, params = {}) {
    const res = await fetch(`https://api.telegram.org/bot${env.telegramBotToken}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!data.ok) throw new Error(`${method}: ${data.description}`);
    return data.result;
  },

  // Telegram будет слать апдейты POST-ом на url, secret — в заголовке X-Telegram-Bot-Api-Secret-Token
  setWebhook(url, secret) {
    return this.callApi('setWebhook', { url, secret_token: secret });
  },

  // Меню команд в клиенте Telegram. commands: [{ command, description }]
  setMyCommands(commands) {
    return this.callApi('setMyCommands', { commands });
  },

  sendMessage(chatId, text) {
    return this.callApi('sendMessage', { chat_id: chatId, text });
  },
};
