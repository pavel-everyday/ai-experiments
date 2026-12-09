import { pingCommandService } from '../../application/pingCommandService.mjs';
import { pingPresenter } from '../telegram-presenters/pingPresenter.mjs';

// ─── PRESENTATION: /ping ──────────────────────────────────────
// handle() возвращает ответ, отправляет его telegramCommandRouter
export const pingCommand = {
  name: 'ping',
  description: 'проверить, что бот жив',
  handle() {
    return pingPresenter.present(pingCommandService.getPong());
  },
};
