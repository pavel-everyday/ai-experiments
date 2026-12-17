import { PHARMACY_ERRORS } from '../../application/pharmacyCommandService.mjs';

// ─── PRESENTATION: /pharmacy и геолокация → ответ (spec 03-pharmacy FR-2, FR-3) ──
const LOCATION_BUTTON_TEXT = '📍 Отправить геолокацию';
const ASK_LOCATION_PRIVATE = '📍 Отправь геолокацию, и я найду ближайшие аптеки.';
const ASK_LOCATION_GROUP = '📍 Отправь геолокацию (📎 → Геопозиция), и я найду ближайшие аптеки.';
const DEFAULT_NAME = 'Аптека'; // spec FR-3.4
const ATTRIBUTION = 'Данные: Geoapify, © OpenStreetMap'; // spec FR-3.8
const UNKNOWN_HOURS = 'часы работы неизвестны';

const ERROR_TEXTS = {
  [PHARMACY_ERRORS.NOT_FOUND]: '😔 Не нашёл аптек рядом.',
  [PHARMACY_ERRORS.SERVICE_UNAVAILABLE]: '⚠️ Сервис поиска аптек сейчас недоступен, попробуй позже.',
};

// Часы работы OSM → по-русски (spec FR-3.3)
const ALWAYS_OPEN = '24/7';
const DAY_NAMES = { Mo: 'пн', Tu: 'вт', We: 'ср', Th: 'чт', Fr: 'пт', Sa: 'сб', Su: 'вс' };
// Дни недели OSM: Mo, Tu, We, Th, Fr, Sa, Su — отдельным словом
const OSM_DAY_REGEX = /\b(Mo|Tu|We|Th|Fr|Sa|Su)\b/g;
// Дефис диапазона между днями или часами: "Mo-Fr", "08:00-21:00"
const RANGE_HYPHEN_REGEX = /(?<=\d|Mo|Tu|We|Th|Fr|Sa|Su)-(?=\d|Mo|Tu|We|Th|Fr|Sa|Su)/g;

export const pharmacyPresenter = {
  // result — из pharmacyCommandService.getLocationRequest()
  presentLocationRequest(result) {
    if (!result.canAskLocation) return { text: ASK_LOCATION_GROUP };
    return { text: ASK_LOCATION_PRIVATE, requestLocationButton: LOCATION_BUTTON_TEXT };
  },

  // result — из pharmacyCommandService.findNearby()
  // Кнопку 📍 убираем в любом ответе на геолокацию (spec FR-2.1)
  present(result) {
    if (!result.ok) return { text: ERROR_TEXTS[result.error], removeKeyboard: true };

    const [nearest] = result.pharmacies;
    return {
      messages: [
        { text: this.formatList(result.pharmacies), removeKeyboard: true },
        // Карточка на карте — ближайшая аптека (spec FR-3, п. 2)
        {
          venue: {
            latitude: nearest.lat,
            longitude: nearest.lon,
            title: nearest.name ?? DEFAULT_NAME,
            // address в Telegram обязателен: нет адреса → расстояние
            address: this.formatAddress(nearest) ?? this.formatDistance(nearest.distance),
          },
        },
      ],
    };
  },

  // 💊 Аптеки рядом:
  //
  // 1. Эвалар — 340 м
  //    Тверская улица, 4
  //    📞 +7 495 123-45-67
  //    🕒 круглосуточно
  //
  // Данные: Geoapify, © OpenStreetMap
  formatList(pharmacies) {
    const items = pharmacies.map((pharmacy, index) => {
      const address = this.formatAddress(pharmacy);
      return [
        `${index + 1}. ${pharmacy.name ?? DEFAULT_NAME} — ${this.formatDistance(pharmacy.distance)}`,
        address && `   ${address}`,
        pharmacy.phones.length > 0 && `   📞 ${pharmacy.phones.join(', ')}`,
        `   🕒 ${this.formatOpeningHours(pharmacy.openingHours)}`,
      ].filter(Boolean).join('\n');
    });
    return ['💊 Аптеки рядом:', '', ...items, '', ATTRIBUTION].join('\n');
  },

  // Улица + дом, только улица или null (spec FR-3.5)
  formatAddress({ street, housenumber }) {
    if (!street) return null;
    return housenumber ? `${street}, ${housenumber}` : street;
  },

  // 4 → "10 м", 194 → "190 м", 17326 → "17.3 км" (spec FR-3.6). Метры округляем до 10, минимум 10
  formatDistance(meters) {
    const rounded = Math.max(10, Math.round(meters / 10) * 10);
    if (rounded < 1000) return `${rounded} м`;
    return `${(meters / 1000).toFixed(1)} км`;
  },

  // "Mo-Fr 08:00-21:00; Sa-Su 09:00-21:00" → "пн–пт 08:00–21:00; сб–вс 09:00–21:00"
  // Непонятное (PH off, sunrise) остаётся как есть
  formatOpeningHours(openingHours) {
    if (!openingHours) return UNKNOWN_HOURS;
    if (openingHours.trim() === ALWAYS_OPEN) return 'круглосуточно';
    return openingHours
      .replace(RANGE_HYPHEN_REGEX, '–')
      .replace(OSM_DAY_REGEX, (day) => DAY_NAMES[day]);
  },
};
