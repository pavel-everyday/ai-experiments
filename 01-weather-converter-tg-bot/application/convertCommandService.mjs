import { frankfurterApiClient, FRANKFURTER_API_ERRORS } from '../adapters/frankfurterApiClient.mjs';

// ─── APPLICATION LAYER ────────────────────────────────────────
// Логика /convert <сумма> <код валюты> → в доллары. Возвращает результат, текст — в convertPresenter.
// Ожидаемые ошибки (плохая сумма, нет валюты) → { ok: false, error }, остальное — throw выше.
const TARGET_CURRENCY = 'USD';

export const CONVERT_ERRORS = {
  MISSING_ARGS: 'MISSING_ARGS',
  INVALID_AMOUNT: 'INVALID_AMOUNT',
  INVALID_CURRENCY: 'INVALID_CURRENCY',
  CURRENCY_NOT_FOUND: 'CURRENCY_NOT_FOUND',
};

export const convertCommandService = {
  // → { ok: true, amount, currency, target, result } | { ok: false, error, currency? }
  async convert({ amountText, currencyText }) {
    if (!amountText || !currencyText) return { ok: false, error: CONVERT_ERRORS.MISSING_ARGS };

    // "100,5" тоже принимаем
    const amount = Number(amountText.replace(',', '.'));
    if (!Number.isFinite(amount) || amount <= 0) return { ok: false, error: CONVERT_ERRORS.INVALID_AMOUNT };

    const currency = currencyText.toUpperCase();
    if (!/^[A-Z]{3}$/.test(currency)) return { ok: false, error: CONVERT_ERRORS.INVALID_CURRENCY };

    const success = (result) => ({ ok: true, amount, currency, target: TARGET_CURRENCY, result });

    // USD → USD: API такое не принимает, считать нечего
    if (currency === TARGET_CURRENCY) return success(amount);

    try {
      return success(await frankfurterApiClient.convert(amount, currency, TARGET_CURRENCY));
    } catch (err) {
      if (err.status === FRANKFURTER_API_ERRORS.CURRENCY_NOT_FOUND) {
        return { ok: false, error: CONVERT_ERRORS.CURRENCY_NOT_FOUND, currency };
      }
      throw err;
    }
  },
};
