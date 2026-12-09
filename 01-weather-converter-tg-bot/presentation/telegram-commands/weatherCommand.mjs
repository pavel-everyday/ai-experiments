import { weatherCommandService, WEATHER_ERRORS } from '../../application/weatherCommandService.mjs';
import { weatherPresenter } from '../telegram-presenters/weatherPresenter.mjs';

// ─── PRESENTATION: /weather <город> ───────────────────────────
export const weatherCommand = {
  name: 'weather',
  usage: '<город>',
  description: 'погода сейчас, например /weather Минск',
  async handle(message, args) {
    // "Нижний Новгород" приходит как ["Нижний", "Новгород"]
    const result = await weatherCommandService.getWeather({ city: args.join(' ') });
    // Ключ в лог не попадает: в cause только текст ошибки сервиса (spec NFR-2)
    if (result.error === WEATHER_ERRORS.SERVICE_UNAVAILABLE) console.error('/weather:', result.cause);
    return weatherPresenter.present(result);
  },
};
