import { env } from '../../config/env.mjs';
import { telegramBotApiClient } from '../telegram-bot-api/telegramBotApiClient.mjs';
import { telegramCommandRouter } from '../telegram-commands/telegramCommandRouter.mjs';

// ─── PRESENTATION: TELEGRAM BOT STARTUP ───────────────────────
// При старте: куда слать апдейты + меню команд, логи. Ошибки не роняют сервер.
export const telegramBotStartup = {
  async run() {
    try {
      // Пустой WEBHOOK_URL = заглушка: вебхук не регистрируем
      if (env.webhookUrl) {
        await telegramBotApiClient.setWebhook(env.webhookUrl, env.telegramWebhookSecret);
        console.log(`Вебхук: ${env.webhookUrl}`);
      } else {
        console.log('WEBHOOK_URL пуст — вебхук не зарегистрирован (заглушка)');
      }

      await telegramBotApiClient.setMyCommands(telegramCommandRouter.getCommandMenu());
      console.log('Меню команд обновлено');
    } catch (err) {
      console.error('Ошибка настройки бота:', err.message);
    }
  },
};
