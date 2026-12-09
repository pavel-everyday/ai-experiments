import { CONVERT_ERRORS } from '../../application/convertCommandService.mjs';

// ─── PRESENTATION: /convert → ответ ───────────────────────────
const USAGE = 'Формат: /convert 100 EUR';

// Код ошибки → текст. Функции: в текст подставляем данные из result
const ERROR_TEXTS = {
  [CONVERT_ERRORS.MISSING_ARGS]: () => USAGE,
  [CONVERT_ERRORS.INVALID_AMOUNT]: () => `Сумма должна быть числом больше 0. ${USAGE}`,
  [CONVERT_ERRORS.INVALID_CURRENCY]: () => `Код валюты — 3 латинские буквы. ${USAGE}`,
  [CONVERT_ERRORS.CURRENCY_NOT_FOUND]: ({ currency }) => `Не знаю валюту ${currency} 🔍 Примеры: EUR, GBP, JPY, CNY.`,
};

export const convertPresenter = {
  present(result) {
    // 100 EUR = 108.56 USD (не больше 2 знаков после точки)
    if (result.ok) {
      return { text: `${result.amount} ${result.currency} = ${Math.round(result.result * 100) / 100} ${result.target}` };
    }

    return { text: ERROR_TEXTS[result.error](result) };
  },
};
