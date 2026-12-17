import { weatherApiClient, WEATHER_API_ERRORS } from '../adapters/weatherApiClient.mjs';

// ─── APPLICATION LAYER ────────────────────────────────────────
// Логика /weather <город> (spec 02-weather FR-2). Возвращает результат, текст — в weatherPresenter.
export const WEATHER_ERRORS = {
  MISSING_CITY: 'MISSING_CITY',
  LOCATION_NOT_FOUND: 'LOCATION_NOT_FOUND',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE', // сервис упал, неверный ключ, любая другая ошибка; cause — для лога
};

export const weatherCommandService = {
  // → { ok: true, weather: { location, current } } | { ok: false, error, city?, cause? }
  async getWeather({ city }) {
    if (!city) return { ok: false, error: WEATHER_ERRORS.MISSING_CITY };

    try {
      return { ok: true, weather: await weatherApiClient.getCurrentWeather(city) };
    } catch (err) {
      if (err.code === WEATHER_API_ERRORS.LOCATION_NOT_FOUND) {
        return { ok: false, error: WEATHER_ERRORS.LOCATION_NOT_FOUND, city };
      }
      return { ok: false, error: WEATHER_ERRORS.SERVICE_UNAVAILABLE, cause: err.message };
    }
  },
};
