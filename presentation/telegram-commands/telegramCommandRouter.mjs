import { unknownCommandService } from '../../application/unknownCommandService.mjs';
import { commandErrorService } from '../../application/commandErrorService.mjs';
import { telegramBotApiClient } from '../telegram-bot-api/telegramBotApiClient.mjs';
import { unknownCommandPresenter } from '../telegram-presenters/unknownCommandPresenter.mjs';
import { commandErrorPresenter } from '../telegram-presenters/commandErrorPresenter.mjs';
import { startCommand } from './startCommand.mjs';
import { pingCommand } from './pingCommand.mjs';
import { weatherCommand } from './weatherCommand.mjs';
import { convertCommand } from './convertCommand.mjs';
import { zogzogCommand } from './zogzogCommand.mjs';
import { pharmacyCommand } from './pharmacyCommand.mjs';
import { jokeCommand } from './jokeCommand.mjs';
import { dogCommand } from './dogCommand.mjs';

// ─── PRESENTATION: TELEGRAM COMMAND ROUTER ────────────────────
// Апдейт → нужная команда → ответ в Telegram. Новая команда = новый файл *Command.mjs + строка в COMMANDS.
// Каждая команда: *Service (данные) → *Presenter (ответ) → sendReply() отсюда.
// Порядок = порядок в списке команд и в меню: сначала команды из spec FR-4, потом остальные
const COMMANDS = [
  startCommand,
  convertCommand,
  weatherCommand,
  pharmacyCommand,
  jokeCommand,
  dogCommand,
  pingCommand,
  zogzogCommand,
];

// Пробелы/табы/переносы подряд (1+) — разделитель между командой и аргументами
const WHITESPACE_SEPARATOR_REGEX = /\s+/;

export const telegramCommandRouter = {
  // Для меню команд в Telegram (setMyCommands)
  getCommandMenu() {
    return COMMANDS.map(({ name, description }) => ({ command: name, description }));
  },

  // Для ответа по умолчанию: + usage ("<город>"), чтобы показать формат команды
  getCommandList() {
    return COMMANDS.map(({ name, usage = '', description }) => ({ command: name, usage, description }));
  },

  async handleUpdate(update) {
    const message = update?.message;
    if (!message) return; // нет нового сообщения (напр. отредактированное) — игнорируем (spec FR-1.4)

    const chatId = message.chat.id;
    const text = message.text?.trim() ?? '';

    // Координаты в лог не пишем (spec 03-pharmacy NFR-3)
    const logText = message.location ? '<геолокация>' : message.text ?? '<без текста>';
    console.log(`${message.from?.username ?? chatId}: ${logText}`);

    // Геолокация (в т. ч. выбранное место и live) → поиск аптек (spec 03-pharmacy FR-1.1)
    if (message.location) {
      return this.runCommand(chatId, pharmacyCommand.name, () => pharmacyCommand.handleLocation(message));
    }

    // "/ping@MyBot arg1 arg2" → name "ping", args ["arg1", "arg2"]
    const [rawName, ...args] = text.split(WHITESPACE_SEPARATOR_REGEX);
    const name = text.startsWith('/') ? rawName.slice(1).split('@')[0].toLowerCase() : null;

    // Обычный текст, стикер, фото, неизвестная команда → ответ по умолчанию (spec FR-4)
    const command = COMMANDS.find((cmd) => cmd.name === name);
    if (!command) {
      const result = unknownCommandService.getUnknown({ commandMenu: this.getCommandList() });
      return this.sendReply(chatId, unknownCommandPresenter.present(result));
    }

    return this.runCommand(chatId, name, () => command.handle(message, args));
  },

  // buildReply() — запускает команду, возвращает ответ *Presenter-а → отправляем в Telegram.
  // Любая непредвиденная ошибка → лог + общий ответ
  async runCommand(chatId, name, buildReply) {
    try {
      const reply = await buildReply();
      await this.sendReply(chatId, reply);
    } catch (err) {
      // Непредвиденная ошибка любой команды (или отправки) → лог + общий ответ пользователю
      console.error(`Ошибка команды /${name}:`, err.message);
      await this.sendReply(chatId, commandErrorPresenter.present(commandErrorService.getUnexpectedError()));
    }
  },

  // Ответ от *Presenter:
  //   { text, requestLocationButton?, removeKeyboard? }
  //   { audio: { filePath, title, performer, caption } }
  //   { venue: { latitude, longitude, title, address } }
  //   { photo: { url }, fallback } — fallback: ответ, если Telegram не принял фото
  //   { messages: [ответ, ответ, ...] } — несколько сообщений по очереди
  async sendReply(chatId, reply) {
    if (reply.messages) {
      for (const item of reply.messages) await this.sendReply(chatId, item);
      return;
    }
    if (reply.audio) return telegramBotApiClient.sendAudio(chatId, reply.audio);
    if (reply.venue) return telegramBotApiClient.sendVenue(chatId, reply.venue);
    if (reply.photo) return this.sendPhotoReply(chatId, reply);
    const { text, requestLocationButton, removeKeyboard } = reply;
    return telegramBotApiClient.sendMessage(chatId, text, { requestLocationButton, removeKeyboard });
  },

  // Свой catch: у неотправленного фото свой текст, а не общий «Что-то пошло не так» (spec 05-dog FR-2)
  async sendPhotoReply(chatId, { photo, fallback }) {
    try {
      await telegramBotApiClient.sendPhoto(chatId, photo);
    } catch (err) {
      console.error(`Фото не отправлено (${photo.url}):`, err.message);
      await this.sendReply(chatId, fallback);
    }
  },
};
