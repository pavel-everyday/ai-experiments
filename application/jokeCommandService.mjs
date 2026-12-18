import { jokeApiClient, JOKE_API_ERRORS } from '../adapters/jokeApiClient.mjs';

// ─── APPLICATION LAYER ────────────────────────────────────────
// Логика /joke [категория] (spec 04-joke FR-2). Возвращает результат, текст — в jokePresenter.
export const JOKE_ERRORS = {
  INVALID_REQUEST: 'INVALID_REQUEST', // лишние слова после категории
  JOKE_NOT_FOUND: 'JOKE_NOT_FOUND', // неизвестная категория или в ней нет безопасных шуток
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE', // сервис упал, завис, любая другая ошибка; cause — для лога
};

export const jokeCommandService = {
  // args: [] или ['programming']
  // → { ok: true, joke: { type, joke } | { type, setup, delivery } } | { ok: false, error, category?, cause? }
  async getJoke({ args }) {
    if (args.length > 1) return { ok: false, error: JOKE_ERRORS.INVALID_REQUEST };
    const [category] = args;

    try {
      return { ok: true, joke: await jokeApiClient.getRandomJoke({ category }) };
    } catch (err) {
      // Без категории «нет шуток» = сервис недоступен: назвать в ответе нечего
      if (category && err.code === JOKE_API_ERRORS.NO_MATCHING_JOKE) {
        return { ok: false, error: JOKE_ERRORS.JOKE_NOT_FOUND, category };
      }
      return { ok: false, error: JOKE_ERRORS.SERVICE_UNAVAILABLE, cause: err.message };
    }
  },
};
