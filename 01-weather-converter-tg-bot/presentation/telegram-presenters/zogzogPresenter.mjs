// ─── PRESENTATION: /zogzog → ответ ────────────────────────────
export const zogzogPresenter = {
  present({ sound }) {
    return {
      audio: {
        filePath: sound.filePath,
        title: sound.title,
        performer: sound.performer,
        caption: `🔊 «${sound.title}» — ${sound.performer}`,
      },
    };
  },
};
