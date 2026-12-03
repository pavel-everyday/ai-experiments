import { telegramBotApiAdapter } from '../adapters/telegramBotApiAdapter.mjs';
import { weatherApiAdapter, WEATHER_API_ERRORS } from '../adapters/weatherApiAdapter.mjs';

// ─── APPLICATION LAYER ────────────────────────────────────────
// Логика /weather <город>. Ожидаемые ошибки (нет города) обрабатываем тут,
// непредвиденные — пробрасываем выше (общая ошибка команды в router).
export const weatherCommandService = {
  async replyWeather(chatId, city) {
    if (!city) {
      return telegramBotApiAdapter.sendMessage(chatId, 'Напишите город: /weather Москва');
    }

    let weather;
    try {
      weather = await weatherApiAdapter.getCurrentWeather(city);
    } catch (err) {
      if (err.code === WEATHER_API_ERRORS.LOCATION_NOT_FOUND) {
        return telegramBotApiAdapter.sendMessage(chatId, `Не нашёл город «${city}» 🔍 Проверьте название.`);
      }
      throw err;
    }

    return telegramBotApiAdapter.sendMessage(chatId, this.formatWeather(weather));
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
