import { pingCommand } from './pingCommand.mjs';

// ─── PRESENTATION: TELEGRAM COMMAND ROUTER ────────────────────
// Апдейт → нужная команда. Новая команда = новый файл *Command.mjs + строка в COMMANDS.
const COMMANDS = [pingCommand];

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

    const command = COMMANDS.find((cmd) => cmd.name === name);
    if (!command) return console.log(`Неизвестная команда: /${name}`);

    console.log(`${message.from?.username ?? message.chat.id}: /${name}`);
    await command.handle(message, args);
  },
};
