import { config } from '../../config/config.mjs';

// ─── PRESENTATION: MIDDLEWARE ─────────────────────────────────
// Пропускаем дальше, только если запрос правда от Telegram
export async function verifyTelegramSecretMiddleware(c, next) {
  const secret = c.req.header('X-Telegram-Bot-Api-Secret-Token');
  if (secret !== config.telegramWebhookSecret) return c.text('forbidden', 403);
  await next();
}
