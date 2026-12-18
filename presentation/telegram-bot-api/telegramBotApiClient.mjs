import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from '../../config/config.mjs';

// ─── PRESENTATION: TELEGRAM BOT API CLIENT ───────────────────
// Выход бота: вызовы Telegram Bot API (fetch, URL, токен, ошибки API). Логики бота нет.
// Лежит в presentation: Telegram — это UI бота (вход — вебхук, выход — этот клиент).
export const telegramBotApiClient = {
  // путь к файлу → file_id в Telegram: один раз загрузили, дальше шлём по id
  fileIdCache: new Map(),

  // JSON-запрос
  callApi(method, params = {}) {
    return this.request(method, {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
  },

  // multipart-запрос (загрузка файла). Content-Type fetch поставит сам
  callApiWithFile(method, formData) {
    return this.request(method, { body: formData });
  },

  async request(method, { headers, body }) {
    const res = await fetch(`https://api.telegram.org/bot${config.telegramBotToken}/${method}`, {
      method: 'POST',
      headers,
      body,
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

  // requestLocationButton — текст кнопки «отправить геолокацию» (только личный чат)
  // removeKeyboard — убрать такую кнопку
  sendMessage(chatId, text, { requestLocationButton, removeKeyboard } = {}) {
    return this.callApi('sendMessage', {
      chat_id: chatId,
      text,
      reply_markup: this.buildReplyMarkup({ requestLocationButton, removeKeyboard }),
    });
  },

  // undefined → поле не уходит в JSON, клавиатура не меняется
  buildReplyMarkup({ requestLocationButton, removeKeyboard }) {
    if (requestLocationButton) {
      return {
        keyboard: [[{ text: requestLocationButton, request_location: true }]],
        resize_keyboard: true,
        one_time_keyboard: true,
      };
    }
    if (removeKeyboard) return { remove_keyboard: true };
    return undefined;
  },

  // Карточка места с картой
  sendVenue(chatId, { latitude, longitude, title, address }) {
    return this.callApi('sendVenue', { chat_id: chatId, latitude, longitude, title, address });
  },

  // Фото по адресу: картинку скачивает сам Telegram
  sendPhoto(chatId, { url }) {
    return this.callApi('sendPhoto', { chat_id: chatId, photo: url });
  },

  // mp3 как аудио-трек: title/performer видны в плеере, caption — подпись под ним
  async sendAudio(chatId, { filePath, title, performer, caption }) {
    const key = String(filePath);
    const fileId = this.fileIdCache.get(key);
    if (fileId) {
      return this.callApi('sendAudio', { chat_id: chatId, audio: fileId, title, performer, caption });
    }

    const form = new FormData();
    form.set('chat_id', String(chatId));
    form.set('title', title);
    form.set('performer', performer);
    form.set('caption', caption);
    const file = await readFile(filePath);
    form.set('audio', new Blob([file], { type: 'audio/mpeg' }), basename(fileURLToPath(filePath)));

    const result = await this.callApiWithFile('sendAudio', form);
    if (result.audio?.file_id) this.fileIdCache.set(key, result.audio.file_id);
    return result;
  },
};
