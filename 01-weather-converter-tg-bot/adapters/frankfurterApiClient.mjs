// ─── ADAPTERS LAYER ───────────────────────────────────────────
// Только вызовы frankfurter.dev (курсы ЕЦБ, без ключа). Логики бота нет.
export const FRANKFURTER_API_ERRORS = {
  CURRENCY_NOT_FOUND: 422, // неизвестный код валюты: { message: "invalid currency: XXX" }
};

// "invalid currency: XXX" → группа 1 = код валюты, которую сервис не знает
const INVALID_CURRENCY_MESSAGE_REGEX = /invalid currency: (\S+)/;

export const frankfurterApiClient = {
  // Курс from → to. GET /v2/rate/usd/eur → { date: "2026-11-10", rate: 0.89318 }
  async getRate(from, to) {
    const url = `https://api.frankfurter.dev/v2/rate/${encodeURIComponent(from.toLowerCase())}/${encodeURIComponent(to.toLowerCase())}`;
    const res = await fetch(url);
    const data = await res.json();

    if (!res.ok) {
      // status — чтобы слой выше мог отличить «нет валюты» от прочих ошибок
      const err = new Error(`frankfurter: ${data.message ?? res.status}`);
      err.status = res.status;
      // "invalid currency: XXX" → какую валюту сервис не знает
      err.currency = data.message?.match(INVALID_CURRENCY_MESSAGE_REGEX)?.[1];
      throw err;
    }
    return { date: data.date, rate: data.rate };
  },
};
