import { JOKE_ERRORS } from '../../application/jokeCommandService.mjs';

// ─── PRESENTATION: /joke → ответ (spec 04-joke FR-2) ──────────
const USAGE = [
  'Формат: /joke или /joke <категория>',
  'Например: /joke programming',
  'Категории: programming, misc, pun, spooky, christmas',
].join('\n');

// Код ошибки → текст. Функции: в текст подставляем данные из result
const ERROR_TEXTS = {
  [JOKE_ERRORS.INVALID_REQUEST]: () => `🤔 Не понял запрос.\n${USAGE}`,
  [JOKE_ERRORS.JOKE_NOT_FOUND]: ({ category }) => `❌ Не нашёл шуток в категории «${category}».\n${USAGE}`,
  [JOKE_ERRORS.SERVICE_UNAVAILABLE]: () => '⚠️ Сервис шуток сейчас недоступен, попробуй позже.',
};

// Вид шутки → текст
const JOKE_FORMATTERS = {
  single: ({ joke }) => `😄 ${joke}`,
  twopart: ({ setup, delivery }) => `😄 ${setup}\n\n${delivery}`,
};

export const jokePresenter = {
  present(result) {
    if (!result.ok) return { text: ERROR_TEXTS[result.error](result) };
    return { text: JOKE_FORMATTERS[result.joke.type](result.joke) };
  },
};
