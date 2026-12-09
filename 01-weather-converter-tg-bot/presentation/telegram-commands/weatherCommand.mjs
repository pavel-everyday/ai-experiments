import { weatherCommandService } from '../../application/weatherCommandService.mjs';
import { weatherPresenter } from '../telegram-presenters/weatherPresenter.mjs';

// ─── PRESENTATION: /weather <город> ───────────────────────────
export const weatherCommand = {
  name: 'weather',
  description: 'Погода в городе: /weather Москва',
  async handle(message, args) {
    // "Нижний Новгород" приходит как ["Нижний", "Новгород"]
    const result = await weatherCommandService.getWeather({ city: args.join(' ') });
    return weatherPresenter.present(result);
  },
};
