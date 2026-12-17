import { startCommandService } from '../../application/startCommandService.mjs';
import { startPresenter } from '../telegram-presenters/startPresenter.mjs';

// ─── PRESENTATION: /start ─────────────────────────────────────
export const startCommand = {
  name: 'start',
  description: 'приветствие',
  handle(message) {
    const result = startCommandService.getGreeting({ firstName: message.from?.first_name });
    return startPresenter.present(result);
  },
};
