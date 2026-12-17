import { pharmacyCommandService, PHARMACY_ERRORS } from '../../application/pharmacyCommandService.mjs';
import { pharmacyPresenter } from '../telegram-presenters/pharmacyPresenter.mjs';

// ─── PRESENTATION: /pharmacy и сообщение с геолокацией (spec 03-pharmacy) ──
export const pharmacyCommand = {
  name: 'pharmacy',
  description: 'ближайшие аптеки по геолокации',

  // /pharmacy → просим геолокацию. Аргументы игнорируем (spec FR-1.3)
  handle(message) {
    const result = pharmacyCommandService.getLocationRequest({ chatType: message.chat.type });
    return pharmacyPresenter.presentLocationRequest(result);
  },

  // Любое сообщение с геолокацией → поиск аптек (spec FR-1.1)
  async handleLocation(message) {
    const { latitude, longitude } = message.location;
    const result = await pharmacyCommandService.findNearby({ lat: latitude, lon: longitude });
    // Ключ в лог не попадает: в cause только HTTP-статус (spec NFR-2)
    if (result.error === PHARMACY_ERRORS.SERVICE_UNAVAILABLE) console.error('/pharmacy:', result.cause);
    return pharmacyPresenter.present(result);
  },
};
