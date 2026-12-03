import { Hono } from 'hono';
import { verifyTelegramSecretMiddleware } from './verifyTelegramSecretMiddleware.mjs';
import { telegramCommandRouter } from '../telegram-commands/telegramCommandRouter.mjs';

// ─── PRESENTATION: TELEGRAM WEBHOOK ROUTES ────────────────────
// Префикс /telegram задаётся в httpServer.mjs
export const telegramWebhookRoutes = new Hono();

telegramWebhookRoutes.post('/webhook', verifyTelegramSecretMiddleware, async (c) => {
  const update = await c.req.json();
  // Не ждём обработку: Telegram должен сразу получить 200, иначе пришлёт апдейт повторно
  telegramCommandRouter
    .handleUpdate(update)
    .catch((err) => console.error('Ошибка обработки апдейта:', err.message));
  return c.text('ok');
});
