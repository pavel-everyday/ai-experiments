import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { handlers } from './handlers.mjs';
import { webhook } from './webhook.mjs';

// ─── SERVER SETUP ─────────────────────────────────────────────
// Только обвязка: роут → обработчик. Логики тут нет.
export const server = {
  createApp() {
    const app = new Hono();

    app.get('/ping', (c) => c.json(handlers.ping()));

    app.post('/telegram/webhook', async (c) => {
      if (!webhook.isFromTelegram(c.req.header('X-Telegram-Bot-Api-Secret-Token'))) return c.text('forbidden', 403);
      handlers.echoUserMessage(await c.req.json());
      return c.text('ok');
    });

    return app;
  },

  start() {
    const port = Number(process.env.PORT) || 3000;

    serve({ fetch: this.createApp().fetch, port }, (info) => {
      console.log(`Сервер: http://localhost:${info.port}  (GET /ping)`);
      // Сервер уже слушает порт — теперь можно звать Telegram
      webhook.setup();
    });
  },
};
