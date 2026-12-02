import { unknownCommandService } from '../../application/unknownCommandService.mjs';
import { commandErrorService } from '../../application/commandErrorService.mjs';
import { pingCommand } from './pingCommand.mjs';
import { weatherCommand } from './weatherCommand.mjs';
import { convertCommand } from './convertCommand.mjs';
import { zogzogCommand } from './zogzogCommand.mjs';

// ─── PRESENTATION: TELEGRAM COMMAND ROUTER ────────────────────
// Апдейт → нужная команда. Новая команда = новый файл *Command.mjs + строка в COMMANDS.
const COMMANDS = [pingCommand, weatherCommand, convertCommand, zogzogCommand];

export const telegramCommandRouter = {
  // Для меню команд в Telegram (setMyCommands)
  getCommandMenu() {
    return COMMANDS.map(({ name, description }) => ({ command: name, description }));
  },

  async handleUpdate(update) {
    const message = update?.message;
    if (!message?.text?.startsWith('/')) return; // не команда — игнорируем

    // "/ping@MyBot arg1 arg2" → name "ping", args ["arg1", "arg2"]
    const [rawName, ...args] = message.text.trim().split(/\s+/);
    const name = rawName.slice(1).split('@')[0].toLowerCase();

    console.log(`${message.from?.username ?? message.chat.id}: ${message.text}`);

    const command = COMMANDS.find((cmd) => cmd.name === name);
    if (!command) return unknownCommandService.replyUnknown(message.chat.id, name, this.getCommandMenu());

    try {
      await command.handle(message, args);
    } catch (err) {
      // Непредвиденная ошибка любой команды → лог + общий ответ пользователю
      console.error(`Ошибка команды /${name}:`, err.message);
      await commandErrorService.replyUnexpectedError(message.chat.id);
    }
  },
};
