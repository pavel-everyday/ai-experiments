import { config } from '../../config/config.mjs';
import { telegramBotApiClient } from '../telegram-bot-api/telegramBotApiClient.mjs';
import { telegramCommandRouter } from '../telegram-commands/telegramCommandRouter.mjs';

// ─── PRESENTATION: TELEGRAM BOT STARTUP ───────────────────────
// При старте: куда слать апдейты + меню команд, логи. Ошибки не роняют сервер.
export const telegramBotStartup = {
  async run() {
    try {
      await telegramBotApiClient.setWebhook(config.webhookUrl, config.telegramWebhookSecret);
      console.log(`Вебхук: ${config.webhookUrl}`);

      await telegramBotApiClient.setMyCommands(telegramCommandRouter.getCommandMenu());
      console.log('Меню команд обновлено');
    } catch (err) {
      console.error('Ошибка настройки бота:', err.message);
    }
  },
};
