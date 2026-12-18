// ─── PRESENTATION: /start → приветствие ───────────────────────
export const startPresenter = {
  // result — из startCommandService.getGreeting()
  present(result) {
    const hello = result.name ? `👋 Привет, ${result.name}!` : '👋 Привет!';
    return {
      text: [
        `${hello} Я умею конвертировать валюты, показывать погоду, искать аптеки рядом и шутить.`,
        'Попробуй, например:',
        '/convert 100 USD EUR',
        '/weather Минск',
        '/pharmacy',
        '/joke programming',
      ].join('\n'),
    };
  },
};
