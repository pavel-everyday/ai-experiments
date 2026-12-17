// ─── APPLICATION LAYER ────────────────────────────────────────
// Сообщение не распознано (spec FR-4): какие команды есть. Текст — в unknownCommandPresenter.
// commandMenu: [{ command, usage, description }]
export const unknownCommandService = {
  getUnknown({ commandMenu }) {
    return { ok: false, commands: commandMenu };
  },
};
