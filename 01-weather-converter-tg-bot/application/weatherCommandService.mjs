import { weatherApiClient, WEATHER_API_ERRORS } from '../adapters/weatherApiClient.mjs';

// ─── APPLICATION LAYER ────────────────────────────────────────
// Логика /weather <город>. Возвращает результат, текст — в weatherPresenter.
// Ожидаемые ошибки (нет города) → { ok: false, error }, непредвиденные — throw выше (router).
export const WEATHER_ERRORS = {
  MISSING_CITY: 'MISSING_CITY',
  LOCATION_NOT_FOUND: 'LOCATION_NOT_FOUND',
};

export const weatherCommandService = {
  // → { ok: true, weather: { location, current } } | { ok: false, error, city? }
  async getWeather({ city }) {
    if (!city) return { ok: false, error: WEATHER_ERRORS.MISSING_CITY };

    try {
      return { ok: true, weather: await weatherApiClient.getCurrentWeather(city) };
    } catch (err) {
      if (err.code === WEATHER_API_ERRORS.LOCATION_NOT_FOUND) {
        return { ok: false, error: WEATHER_ERRORS.LOCATION_NOT_FOUND, city };
      }
      throw err;
    }
  },
};
