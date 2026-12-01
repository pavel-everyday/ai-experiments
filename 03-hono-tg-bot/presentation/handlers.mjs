import { applicationLayer } from '../application/applicationLayer.mjs';

// ─── HANDLERS (presentation) ──────────────────────────────────
// Бизнес-сценарии бота: один метод = один сценарий.
// Как запросы доходят сюда (HTTP, вебхук, секрет) — в server.mjs и webhook.mjs.
export const handlers = {
  // Сценарий: проверить, что сервер жив
  ping() {
    return { pong: true };
  },

  // Сценарий: пользователь написал текст → бот повторяет его через 5 сек
  echoUserMessage(update) {
    const msg = applicationLayer.getMessageToReply(update);
    if (!msg) return;

    console.log(`${msg.from?.username ?? msg.chat.id}: ${msg.text}`);
    // Не ждём ответа (там пауза 5 сек): Telegram должен сразу получить 200,
    // иначе он пришлёт апдейт повторно
    applicationLayer.replyTo(msg).catch((err) => console.error('Ошибка ответа:', err.message));
  },
};
