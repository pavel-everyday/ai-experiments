import { pingCommandService } from '../../application/pingCommandService.mjs';

// ─── PRESENTATION: /ping ──────────────────────────────────────
export const pingCommand = {
  name: 'ping',
  description: 'Проверить, что бот жив',
  handle(message) {
    return pingCommandService.replyPong(message.chat.id);
  },
};
