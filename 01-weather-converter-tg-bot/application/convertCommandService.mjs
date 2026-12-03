import { telegramBotApiAdapter } from '../adapters/telegramBotApiAdapter.mjs';
import { frankfurterApiAdapter, FRANKFURTER_API_ERRORS } from '../adapters/frankfurterApiAdapter.mjs';

// ─── APPLICATION LAYER ────────────────────────────────────────
// Логика /convert <сумма> <код валюты> → в доллары.
// Ожидаемые ошибки (плохая сумма, нет валюты) обрабатываем тут, остальное — выше.
const TARGET_CURRENCY = 'USD';
const USAGE = 'Формат: /convert 100 EUR';

export const convertCommandService = {
  async replyConversion(chatId, amountText, currencyText) {
    const reply = (text) => telegramBotApiAdapter.sendMessage(chatId, text);

    if (!amountText || !currencyText) return reply(USAGE);

    // "100,5" тоже принимаем
    const amount = Number(amountText.replace(',', '.'));
    if (!Number.isFinite(amount) || amount <= 0) return reply(`Сумма должна быть числом больше 0. ${USAGE}`);

    const currency = currencyText.toUpperCase();
    if (!/^[A-Z]{3}$/.test(currency)) return reply(`Код валюты — 3 латинские буквы. ${USAGE}`);

    // USD → USD: API такое не принимает, считать нечего
    if (currency === TARGET_CURRENCY) return reply(this.format(amount, currency, amount));

    let result;
    try {
      result = await frankfurterApiAdapter.convert(amount, currency, TARGET_CURRENCY);
    } catch (err) {
      if (err.status === FRANKFURTER_API_ERRORS.CURRENCY_NOT_FOUND) {
        return reply(`Не знаю валюту ${currency} 🔍 Примеры: EUR, GBP, JPY, CNY.`);
      }
      throw err;
    }

    return reply(this.format(amount, currency, result));
  },

  // 100 EUR = 108.56 USD (не больше 2 знаков после точки)
  format(amount, currency, result) {
    return `${amount} ${currency} = ${Math.round(result * 100) / 100} ${TARGET_CURRENCY}`;
  },
};
