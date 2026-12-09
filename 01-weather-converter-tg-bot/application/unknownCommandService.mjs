// ─── APPLICATION LAYER ────────────────────────────────────────
// Сообщение не распознано (spec FR-4): какие команды есть. Текст — в unknownCommandPresenter.
// commandMenu: [{ command, description }]
export const unknownCommandService = {
  getUnknown({ commandMenu }) {
    return { ok: false, commands: commandMenu };
  },
};
