  import { zogzogCommandService } from '../../application/zogzogCommandService.mjs';

// ─── PRESENTATION: /zogzog ────────────────────────────────────
export const zogzogCommand = {
  name: 'zogzog',
  description: 'Случайный смешной звук из Warcraft',
  handle(message) {
    return zogzogCommandService.replyRandomSound(message.chat.id);
  },
};