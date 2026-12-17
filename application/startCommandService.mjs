// ─── APPLICATION LAYER ────────────────────────────────────────
// Логика /start (spec 01-converter FR-2, 02-weather FR-3): к кому обращаться.
// Имя = только first_name; пустое → приветствие без имени (FR-2.1). Текст — в startPresenter.
export const startCommandService = {
  // → { ok: true, name: 'Аня' | null }
  getGreeting({ firstName }) {
    return { ok: true, name: firstName?.trim() || null };
  },
};
