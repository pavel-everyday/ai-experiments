import { config } from '../config/config.mjs';

// ─── ADAPTERS LAYER ───────────────────────────────────────────
// Только вызовы Geoapify Places API. Логики бота нет.
// Дока: https://apidocs.geoapify.com/docs/places/
export const geoapifyApiClient = {
  // Ближайшие аптеки к точке, без радиуса (spec 03-pharmacy FR-3.1), сначала ближайшие.
  // ⚠️ Geoapify: сначала долгота, потом широта
  // → [{ name, street, housenumber, distance, lat, lon, opening_hours, contact }, ...]
  async getNearbyPharmacies({ lat, lon, limit }) {
    // Ключ необязателен (spec NFR-4): нет ключа → ошибка, как при недоступном сервисе
    if (!config.geoapifyApiKey) throw new Error('geoapify: GEOAPIFY_API_KEY не задан');

    const url = new URL('https://api.geoapify.com/v2/places');
    url.searchParams.set('categories', 'healthcare.pharmacy');
    url.searchParams.set('bias', `proximity:${lon},${lat}`);
    url.searchParams.set('limit', String(limit));
    url.searchParams.set('lang', 'ru');
    url.searchParams.set('apiKey', config.geoapifyApiKey);

    const res = await fetch(url);
    if (!res.ok) {
      // URL в текст ошибки не кладём: в нём ключ (spec NFR-2)
      const err = new Error(`geoapify: HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    const data = await res.json();
    return data.features.map((feature) => feature.properties);
  },
};
