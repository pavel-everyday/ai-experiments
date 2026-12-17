import { COMMAND_ERRORS } from '../../application/commandErrorService.mjs';

// ─── PRESENTATION: непредвиденная ошибка команды → ответ ──────
const ERROR_TEXTS = {
  [COMMAND_ERRORS.UNEXPECTED]: '😵 Что-то пошло не так. Попробуйте позже.',
};

export const commandErrorPresenter = {
  // result — из commandErrorService.getUnexpectedError()
  present(result) {
    return { text: ERROR_TEXTS[result.error] };
  },
};
