// ─── PRESENTATION: /start → приветствие ───────────────────────
export const startPresenter = {
  // result — из startCommandService.getGreeting()
  present(result) {
    const hello = result.name ? `👋 Привет, ${result.name}!` : '👋 Привет!';
    return {
      text: [
        `${hello} Я умею конвертировать валюты и показывать погоду.`,
        'Попробуй, например:',
        '/convert 100 USD EUR',
        '/weather Минск',
      ].join('\n'),
    };
  },
};
