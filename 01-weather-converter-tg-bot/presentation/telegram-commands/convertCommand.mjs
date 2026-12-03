import { convertCommandService } from '../../application/convertCommandService.mjs';

// ─── PRESENTATION: /convert <сумма> <валюта> ──────────────────
export const convertCommand = {
  name: 'convert',
  description: 'Валюта в доллары: /convert 100 EUR',
  handle(message, [amount, currency]) {
    return convertCommandService.replyConversion(message.chat.id, amount, currency);
  },
};
