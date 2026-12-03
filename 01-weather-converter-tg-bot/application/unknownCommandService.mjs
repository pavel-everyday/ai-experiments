import { telegramBotApiAdapter } from '../adapters/telegramBotApiAdapter.mjs';

// ─── APPLICATION LAYER ────────────────────────────────────────
// Ответ на команду, которой нет. commandMenu: [{ command, description }]
export const unknownCommandService = {
  replyUnknown(chatId, name, commandMenu) {
    const list = commandMenu.map(({ command, description }) => `/${command} — ${description}`).join('\n');
    return telegramBotApiAdapter.sendMessage(chatId, `Не знаю команду /${name} 🤷\n\nДоступные команды:\n${list}`);
  },
};
