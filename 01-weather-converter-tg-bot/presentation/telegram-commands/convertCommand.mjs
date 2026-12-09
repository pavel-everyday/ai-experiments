import { convertCommandService } from '../../application/convertCommandService.mjs';
import { convertPresenter } from '../telegram-presenters/convertPresenter.mjs';

// ─── PRESENTATION: /convert <сумма> <валюта> ──────────────────
export const convertCommand = {
  name: 'convert',
  description: 'Валюта в доллары: /convert 100 EUR',
  async handle(message, [amountText, currencyText]) {
    const result = await convertCommandService.convert({ amountText, currencyText });
    return convertPresenter.present(result);
  },
};
