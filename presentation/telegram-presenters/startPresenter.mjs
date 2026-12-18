// ─── PRESENTATION: /start → приветствие ───────────────────────
export const startPresenter = {
  // result — из startCommandService.getGreeting()
  present(result) {
    const hello = result.name ? `👋 Привет, ${result.name}!` : '👋 Привет!';
    return {
      text: [
        `${hello} Я умею конвертировать валюты, показывать погоду, искать аптеки рядом, шутить и присылать фото собак.`,
        'Попробуй, например:',
        '/convert 100 USD EUR',
        '/weather Минск',
        '/pharmacy',
        '/joke programming',
        '/dog',
      ].join('\n'),
    };
  },
};
