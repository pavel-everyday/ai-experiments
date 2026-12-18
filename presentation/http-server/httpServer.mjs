import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { config } from '../../config/config.mjs';
import { healthCheckRoutes } from './healthCheckRoutes.mjs';
import { telegramWebhookRoutes } from '../telegram-webhook/telegramWebhookRoutes.mjs';
import { telegramBotStartup } from '../telegram-webhook/telegramBotStartup.mjs';

// ─── PRESENTATION: HTTP SERVER ────────────────────────────────
// Только обвязка Hono: подключение групп роутов, 404, порт. Логики нет.
export const httpServer = {
  createApp() {
    const app = new Hono();

    app.route('/', healthCheckRoutes); //        → GET  /ping, /health
    app.route('/telegram', telegramWebhookRoutes); // → POST /telegram/webhook

    // Неизвестный путь или метод
    app.notFound((c) => c.json({ error: 'not found' }, 404));
    // Непойманная ошибка в роуте: логируем, наружу детали не отдаём
    app.onError((err, c) => {
      console.error(`Ошибка ${c.req.method} ${c.req.path}:`, err.message);
      return c.json({ error: 'internal server error' }, 500);
    });
    return app;
  },

  start() {
    serve({ fetch: this.createApp().fetch, port: config.port }, (info) => {
      console.log(`Сервер: http://localhost:${info.port}  (GET /ping, /health)`);
      // Порт уже слушается — можно говорить Telegram, куда слать апдейты
      telegramBotStartup.run();
    });
  },
};
