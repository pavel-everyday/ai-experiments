// ─── APPLICATION LAYER ────────────────────────────────────────
// Команда упала с непредвиденной ошибкой. Один результат на все команды.
// Текст — в commandErrorPresenter.
export const COMMAND_ERRORS = {
  UNEXPECTED: 'UNEXPECTED',
};

export const commandErrorService = {
  getUnexpectedError() {
    return { ok: false, error: COMMAND_ERRORS.UNEXPECTED };
  },
};
