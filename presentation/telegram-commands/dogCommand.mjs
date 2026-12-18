import { dogCommandService, DOG_ERRORS } from '../../application/dogCommandService.mjs';
import { dogPresenter } from '../telegram-presenters/dogPresenter.mjs';

// ─── PRESENTATION: /dog ───────────────────────────────────────
export const dogCommand = {
  name: 'dog',
  description: 'случайное фото собаки',
  // Слова после команды игнорируем (spec 05-dog FR-2)
  async handle() {
    const result = await dogCommandService.getPhoto();
    if (result.error === DOG_ERRORS.SERVICE_UNAVAILABLE) console.error('/dog:', result.cause);
    return dogPresenter.present(result);
  },
};
