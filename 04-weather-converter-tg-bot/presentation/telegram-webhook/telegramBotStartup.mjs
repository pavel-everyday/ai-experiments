import { telegramBotSetupService } from '../../application/telegramBotSetupService.mjs';
import { telegramCommandRouter } from '../telegram-commands/telegramCommandRouter.mjs';

// ─── PRESENTATION: TELEGRAM BOT STARTUP ───────────────────────
// Что делаем при старте сервера + логи. Ошибки не роняют сервер.
export const telegramBotStartup = {
  async run() {
    try {
      const url = await telegramBotSetupService.registerWebhook();
      console.log(url ? `Вебхук: ${url}` : 'WEBHOOK_URL пуст — вебхук не зарегистрирован (заглушка)');

      await telegramBotSetupService.publishCommandMenu(telegramCommandRouter.getCommandMenu());
      console.log('Меню команд обновлено');
    } catch (err) {
      console.error('Ошибка настройки бота:', err.message);
    }
  },
};
