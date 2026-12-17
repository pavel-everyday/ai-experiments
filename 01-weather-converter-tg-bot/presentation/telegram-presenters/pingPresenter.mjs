// ─── PRESENTATION: /ping → ответ ──────────────────────────────
// Ответ = { text } или { audio }, его отправляет telegramCommandRouter
export const pingPresenter = {
  // result — из pingCommandService.getPong()
  present(result) {
    if (result.ok) return { text: 'pong 🏓' };
  },
};
