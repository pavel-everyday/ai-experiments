import { zogzogCommandService } from '../../application/zogzogCommandService.mjs';
import { zogzogPresenter } from '../telegram-presenters/zogzogPresenter.mjs';

// ─── PRESENTATION: /zogzog ────────────────────────────────────
export const zogzogCommand = {
  name: 'zogzog',
  description: 'Случайный смешной звук из Warcraft',
  async handle(message) {
    const result = await zogzogCommandService.pickSound({ chatId: message.chat.id });
    return zogzogPresenter.present(result);
  },
};
