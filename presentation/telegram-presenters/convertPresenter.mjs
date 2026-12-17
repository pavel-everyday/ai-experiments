import { CONVERT_ERRORS } from '../../application/convertCommandService.mjs';

// ─── PRESENTATION: /convert → ответ (spec 01-converter FR-3) ──
const USAGE = 'Формат: /convert <сумма> <из валюты> <в валюту>\nНапример: /convert 100 USD EUR';

// Код ошибки → текст. Функции: в текст подставляем данные из result
const ERROR_TEXTS = {
  [CONVERT_ERRORS.INVALID_REQUEST]: () => `🤔 Не понял запрос.\n${USAGE}`,
  [CONVERT_ERRORS.CURRENCY_NOT_FOUND]: ({ currency }) => `❌ Не знаю такую валюту (${currency}).\n${USAGE}`,
  [CONVERT_ERRORS.SERVICE_UNAVAILABLE]: () => '⚠️ Сервис курсов сейчас недоступен, попробуй позже.',
};

// Не больше 4 знаков после точки, тысячи через запятую: 1152.375 → "1,152.375" (FR-3.1)
const numberFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 });

export const convertPresenter = {
  present(result) {
    if (!result.ok) return { text: ERROR_TEXTS[result.error](result) };

    const { amount, from, to, date, rate } = result;
    return {
      text: [
        `💱 ${numberFormat.format(amount)} ${from} = ${numberFormat.format(result.result)} ${to}`,
        `Курс на ${date}: 1 ${from} = ${rate} ${to}`, // курс — как вернул сервис, без округления
      ].join('\n'),
    };
  },
};
