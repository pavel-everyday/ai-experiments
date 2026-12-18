// ─── ADAPTERS LAYER ───────────────────────────────────────────
// Только вызовы JokeAPI (без ключа). Логики бота нет.
// Дока: https://v2.jokeapi.dev/
export const JOKE_API_ERRORS = {
  NO_MATCHING_JOKE: 106, // неизвестная категория или в ней нет безопасных шуток (приходит с HTTP 400)
};

// Сервис завис → ошибка, иначе пользователь не получит ответа (spec 04-joke NFR-2, NFR-3)
const REQUEST_TIMEOUT_MS = 5000;

const ANY_CATEGORY = 'Any';

export const jokeApiClient = {
  // Случайная безопасная шутка. Без category — из любой категории
  // → { type: 'single', joke } | { type: 'twopart', setup, delivery }
  async getRandomJoke({ category = ANY_CATEGORY } = {}) {
    const url = `https://v2.jokeapi.dev/joke/${encodeURIComponent(category)}?safe-mode`;
    const res = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    // Тело читаем при любом статусе: код ошибки лежит в нём
    const data = await res.json();

    if (!res.ok || data.error) {
      // code — чтобы слой выше мог отличить «нет шуток» от прочих ошибок
      const err = new Error(`jokeapi: ${data.message ?? `HTTP ${res.status}`}`);
      err.code = data.code;
      throw err;
    }

    if (data.type === 'single' && data.joke) return { type: data.type, joke: data.joke };
    if (data.type === 'twopart' && data.setup && data.delivery) {
      return { type: data.type, setup: data.setup, delivery: data.delivery };
    }
    throw new Error(`jokeapi: неожиданный формат ответа (type: ${data.type})`);
  },
};
