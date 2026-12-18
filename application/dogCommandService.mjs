import { dogApiClient } from '../adapters/dogApiClient.mjs';

// ─── APPLICATION LAYER ────────────────────────────────────────
// Логика /dog (spec 05-dog FR-2). Возвращает результат, ответ — в dogPresenter.
export const DOG_ERRORS = {
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE', // сервис упал, завис, любая другая ошибка; cause — для лога
};

export const dogCommandService = {
  // → { ok: true, photoUrl } | { ok: false, error, cause }
  async getPhoto() {
    try {
      return { ok: true, photoUrl: await dogApiClient.getRandomPhoto() };
    } catch (err) {
      return { ok: false, error: DOG_ERRORS.SERVICE_UNAVAILABLE, cause: err.message };
    }
  },
};
