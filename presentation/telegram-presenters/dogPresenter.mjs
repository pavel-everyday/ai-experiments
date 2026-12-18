import { DOG_ERRORS } from '../../application/dogCommandService.mjs';

// ─── PRESENTATION: /dog → ответ (spec 05-dog FR-2) ────────────
const ERROR_TEXTS = {
  [DOG_ERRORS.SERVICE_UNAVAILABLE]: '⚠️ Сервис с фото собак сейчас недоступен, попробуй позже.',
};

// Фото нашли, но Telegram его не принял
const SEND_FAILED_TEXT = '⚠️ Не получилось отправить фото, попробуй ещё раз.';

export const dogPresenter = {
  // result — из dogCommandService.getPhoto()
  present(result) {
    if (!result.ok) return { text: ERROR_TEXTS[result.error] };
    return { photo: { url: result.photoUrl }, fallback: { text: SEND_FAILED_TEXT } };
  },
};
