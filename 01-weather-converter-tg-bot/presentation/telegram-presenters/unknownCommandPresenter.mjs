// ─── PRESENTATION: ответ по умолчанию (spec FR-4) ─────────────
// Неизвестная команда, обычный текст, стикер, фото → обязательная фраза + список команд
export const unknownCommandPresenter = {
  // commands: [{ command, usage, description }] → "/weather <город> — погода сейчас, …"
  present({ commands }) {
    const list = commands
      .map(({ command, usage, description }) => `/${[command, usage].filter(Boolean).join(' ')} — ${description}`)
      .join('\n');
    return { text: `Рад буду помочь, выбери команду:\n${list}` };
  },
};
