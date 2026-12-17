import { frankfurterApiClient, FRANKFURTER_API_ERRORS } from '../adapters/frankfurterApiClient.mjs';

// ─── APPLICATION LAYER ────────────────────────────────────────
// Логика /convert <сумма> <из валюты> <в валюту> (spec 01-converter FR-3).
// Возвращает результат, текст — в convertPresenter.
export const CONVERT_ERRORS = {
  INVALID_REQUEST: 'INVALID_REQUEST', // не хватает / лишние параметры, плохая сумма или код валюты
  CURRENCY_NOT_FOUND: 'CURRENCY_NOT_FOUND',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE', // сервис курсов упал / ответил ошибкой; cause — для лога
};

const POSITIVE_DECIMAL_WITH_DOT_REGEX = /^\d+(\.\d+)?$/; // 100, 12.5. Дробь только через точку: 12,5 и 1,000 — ошибка формата
const CURRENCY_CODE_3_LETTERS_REGEX = /^[A-Z]{3}$/; // ISO 4217: USD, EUR, BTC

export const convertCommandService = {
  // args: ['100', 'usd', 'eur']
  // → { ok: true, amount, from, to, result, rate, date } | { ok: false, error, currency?, cause? }
  async convert({ args }) {
    const invalid = { ok: false, error: CONVERT_ERRORS.INVALID_REQUEST };
    if (args.length !== 3) return invalid; // лишние параметры — тоже ошибка формата

    const [amountText, fromText, toText] = args;
    if (!POSITIVE_DECIMAL_WITH_DOT_REGEX.test(amountText)) return invalid;
    const amount = Number(amountText);
    if (amount <= 0) return invalid;

    const from = fromText.toUpperCase();
    const to = toText.toUpperCase();
    if (!CURRENCY_CODE_3_LETTERS_REGEX.test(from) || !CURRENCY_CODE_3_LETTERS_REGEX.test(to)) return invalid;

    const success = ({ date, rate }) => ({ ok: true, amount, from, to, result: amount * rate, rate, date });

    // Одинаковые валюты: в сервис не ходим, курс 1, дата сегодня (FR-3.3)
    if (from === to) return success({ date: new Date().toISOString().slice(0, 10), rate: 1 });

    try {
      return success(await frankfurterApiClient.getRate(from, to));
    } catch (err) {
      if (err.status === FRANKFURTER_API_ERRORS.CURRENCY_NOT_FOUND) {
        return { ok: false, error: CONVERT_ERRORS.CURRENCY_NOT_FOUND, currency: err.currency ?? `${from}/${to}` };
      }
      return { ok: false, error: CONVERT_ERRORS.SERVICE_UNAVAILABLE, cause: err.message };
    }
  },
};
