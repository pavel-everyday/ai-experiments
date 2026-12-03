// ─── ADAPTERS LAYER ───────────────────────────────────────────
// Только вызовы frankfurter.dev (курсы ЕЦБ, без ключа). Логики бота нет.
export const FRANKFURTER_API_ERRORS = {
  CURRENCY_NOT_FOUND: 404, // неизвестный код валюты
};

export const frankfurterApiAdapter = {
  // Конвертация amount из валюты from в валюту to. Возвращает число
  async convert(amount, from, to) {
    const url = new URL('https://api.frankfurter.dev/v1/latest');
    url.searchParams.set('amount', amount);
    url.searchParams.set('base', from);
    url.searchParams.set('symbols', to);

    const res = await fetch(url);
    const data = await res.json();

    if (!res.ok) {
      // status — чтобы слой выше мог отличить «нет валюты» от прочих ошибок
      const err = new Error(`frankfurter: ${data.message ?? res.status}`);
      err.status = res.status;
      throw err;
    }
    return data.rates[to];
  },
};
