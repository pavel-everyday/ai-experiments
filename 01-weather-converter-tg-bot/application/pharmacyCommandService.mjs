import { geoapifyApiClient } from '../adapters/geoapifyApiClient.mjs';

// ─── APPLICATION LAYER ────────────────────────────────────────
// Логика /pharmacy и поиска аптек по геолокации (spec 03-pharmacy FR-2, FR-3). Текст — в pharmacyPresenter.
export const PHARMACY_ERRORS = {
  NOT_FOUND: 'NOT_FOUND',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE', // сервис упал, неверный ключ, любая другая ошибка; cause — для лога
};

// Сколько аптек показываем (spec FR-3.1)
const PHARMACY_LIMIT = 5;

// В данных несколько телефонов идут через ";" (spec FR-3.7)
const PHONE_SEPARATOR = ';';

export const pharmacyCommandService = {
  // Кнопку «отправить геолокацию» Telegram показывает только в личном чате (spec FR-2)
  // → { ok: true, canAskLocation }
  getLocationRequest({ chatType }) {
    return { ok: true, canAskLocation: chatType === 'private' };
  },

  // → { ok: true, pharmacies: [{ name, street, housenumber, distance, lat, lon, openingHours, phones }] }
  //   | { ok: false, error, cause? }
  async findNearby({ lat, lon }) {
    let places;
    try {
      places = await geoapifyApiClient.getNearbyPharmacies({ lat, lon, limit: PHARMACY_LIMIT });
    } catch (err) {
      return { ok: false, error: PHARMACY_ERRORS.SERVICE_UNAVAILABLE, cause: err.message };
    }

    if (places.length === 0) return { ok: false, error: PHARMACY_ERRORS.NOT_FOUND };

    return {
      ok: true,
      pharmacies: places.map((place) => ({
        name: place.name ?? null,
        street: place.street ?? null,
        housenumber: place.housenumber ?? null,
        distance: place.distance,
        lat: place.lat,
        lon: place.lon,
        openingHours: place.opening_hours ?? null,
        phones: this.parsePhones(place.contact?.phone),
      })),
    };
  },

  // "+7 347 2600393;+7 800 5500393" → ["+7 347 2600393", "+7 800 5500393"]
  parsePhones(phone) {
    if (!phone) return [];
    return phone.split(PHONE_SEPARATOR).map((p) => p.trim()).filter(Boolean);
  },
};
