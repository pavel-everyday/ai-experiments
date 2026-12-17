import { WEATHER_ERRORS } from '../../application/weatherCommandService.mjs';

// ─── PRESENTATION: /weather → ответ (spec 02-weather FR-2) ────
const USAGE = 'Формат: /weather <город>\nНапример: /weather Минск';

// Код ошибки → текст. Функции: в текст подставляем данные из result
const ERROR_TEXTS = {
  [WEATHER_ERRORS.MISSING_CITY]: () => `🤔 Не указан город.\n${USAGE}`,
  [WEATHER_ERRORS.LOCATION_NOT_FOUND]: ({ city }) => `❌ Не нашёл город «${city}».\n${USAGE}`,
  [WEATHER_ERRORS.SERVICE_UNAVAILABLE]: () => '⚠️ Сервис погоды сейчас недоступен, попробуй позже.',
};

export const weatherPresenter = {
  present(result) {
    if (!result.ok) return { text: ERROR_TEXTS[result.error](result) };
    return { text: this.formatWeather(result.weather) };
  },

  // 🌤 Минск, Belarus (2026-11-11 14:30)
  // Пасмурно, 3°C (ощущается как -0.4°C)
  // Ветер 14.4 км/ч, влажность 81%
  formatWeather({ location, current }) {
    return [
      `🌤 ${location.name}, ${location.country} (${location.localtime})`,
      `${current.condition.text}, ${current.temp_c}°C (ощущается как ${current.feelslike_c}°C)`,
      `Ветер ${current.wind_kph} км/ч, влажность ${current.humidity}%`,
    ].join('\n');
  },
};
