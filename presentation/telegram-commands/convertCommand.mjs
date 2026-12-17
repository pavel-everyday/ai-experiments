import { convertCommandService, CONVERT_ERRORS } from '../../application/convertCommandService.mjs';
import { convertPresenter } from '../telegram-presenters/convertPresenter.mjs';

// ─── PRESENTATION: /convert <сумма> <из валюты> <в валюту> ────
export const convertCommand = {
  name: 'convert',
  usage: '<сумма> <из валюты> <в валюту>',
  description: 'конвертация, например /convert 100 USD EUR',
  async handle(message, args) {
    const result = await convertCommandService.convert({ args });
    if (result.error === CONVERT_ERRORS.SERVICE_UNAVAILABLE) console.error('/convert:', result.cause);
    return convertPresenter.present(result);
  },
};
