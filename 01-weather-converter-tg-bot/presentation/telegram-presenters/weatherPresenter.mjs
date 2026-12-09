import { WEATHER_ERRORS } from '../../application/weatherCommandService.mjs';

// ─── PRESENTATION: /weather → ответ ───────────────────────────
// Код ошибки → текст. Функции: в текст подставляем данные из result
const ERROR_TEXTS = {
  [WEATHER_ERRORS.MISSING_CITY]: () => 'Напишите город: /weather Москва',
  [WEATHER_ERRORS.LOCATION_NOT_FOUND]: ({ city }) => `Не нашёл город «${city}» 🔍 Проверьте название.`,
};

export const weatherPresenter = {
  present(result) {
    if (result.ok) return { text: this.formatWeather(result.weather) };

    return { text: ERROR_TEXTS[result.error](result) };
  },

  formatWeather({ location, current }) {
    const windMs = (current.wind_kph / 3.6).toFixed(1);
    return [
      `📍 ${location.name}, ${location.country}`,
      `🌡 ${Math.round(current.temp_c)}°C (ощущается как ${Math.round(current.feelslike_c)}°C)`,
      `☁️ ${current.condition.text}`,
      `💨 Ветер ${windMs} м/с`,
      `💧 Влажность ${current.humidity}%`,
    ].join('\n');
  },
};
