import { applicationLayer } from '../application/applicationLayer.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ─── PRESENTATION LAYER ───────────────────────────────────────
// Запуск, цикл опроса, вывод в консоль, обработка ошибок.
export const presentationLayer = {
  MIN_INTERVAL_MS: 5000, // минимум между запросами getUpdates

  async start() {
    console.log('Бот запущен. Ctrl+C для выхода.');

    while (true) {
      const startedAt = Date.now();
      try {
        const messages = await applicationLayer.getNewMessages();

        for (const msg of messages) {
          console.log(`${msg.from?.username ?? msg.chat.id}: ${msg.text}`);
          await applicationLayer.replyTo(msg);
        }
      } catch (err) {
        console.error('Ошибка:', err.message);
        await sleep(3000); // пауза перед повтором
      }

      // Не чаще 1 запроса в 5 сек: ждём остаток, если запрос вернулся быстро
      const elapsed = Date.now() - startedAt;
      if (elapsed < this.MIN_INTERVAL_MS) await sleep(this.MIN_INTERVAL_MS - elapsed);
    }
  },
};
