import { config } from '../config/config.mjs';

// ─── ADAPTERS LAYER ───────────────────────────────────────────
// Только вызовы weatherapi.com. Логики бота нет.
// Коды ошибок: https://www.weatherapi.com/docs/#intro-error-codes
export const WEATHER_API_ERRORS = {
  LOCATION_NOT_FOUND: 1006,
};

export const weatherApiClient = {
  // Текущая погода. lang=ru — описание погоды на русском
  async getCurrentWeather(city) {
    const url = new URL('https://api.weatherapi.com/v1/current.json');
    url.searchParams.set('key', config.weatherApiKey);
    url.searchParams.set('q', city);
    url.searchParams.set('lang', 'ru');

    const res = await fetch(url);
    const data = await res.json();

    if (data.error) {
      // code — чтобы слой выше мог отличить «нет города» от прочих ошибок
      const err = new Error(`weatherapi: ${data.error.message}`);
      err.code = data.error.code;
      throw err;
    }
    return data; // { location, current }
  },
};
