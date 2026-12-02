import { weatherCommandService } from '../../application/weatherCommandService.mjs';

// ─── PRESENTATION: /weather <город> ───────────────────────────
export const weatherCommand = {
  name: 'weather',
  description: 'Погода в городе: /weather Москва',
  handle(message, args) {
    // "Нижний Новгород" приходит как ["Нижний", "Новгород"]
    return weatherCommandService.replyWeather(message.chat.id, args.join(' '));
  },
};
