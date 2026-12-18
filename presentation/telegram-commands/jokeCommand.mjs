import { jokeCommandService, JOKE_ERRORS } from '../../application/jokeCommandService.mjs';
import { jokePresenter } from '../telegram-presenters/jokePresenter.mjs';

// ─── PRESENTATION: /joke [категория] ──────────────────────────
export const jokeCommand = {
  name: 'joke',
  usage: '[категория]',
  description: 'шутка, например /joke programming',
  async handle(message, args) {
    const result = await jokeCommandService.getJoke({ args });
    if (result.error === JOKE_ERRORS.SERVICE_UNAVAILABLE) console.error('/joke:', result.cause);
    return jokePresenter.present(result);
  },
};
