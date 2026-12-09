// ─── PRESENTATION: ответ по умолчанию (spec FR-4) ─────────────
// Неизвестная команда, обычный текст, стикер, фото → обязательная фраза + список команд
export const unknownCommandPresenter = {
  present({ commands }) {
    const list = commands.map(({ command, description }) => `/${command} — ${description}`).join('\n');
    return { text: `Рад буду помочь, выбери команду:\n${list}` };
  },
};
