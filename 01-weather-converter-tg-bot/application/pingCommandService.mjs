// ─── APPLICATION LAYER ────────────────────────────────────────
// Логика команды /ping: бот жив. Текст ответа — в pingPresenter.
export const pingCommandService = {
  getPong() {
    return { ok: true };
  },
};
