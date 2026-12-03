import { telegramBotApiAdapter } from '../adapters/telegramBotApiAdapter.mjs';
import { zogzogSoundLibraryAdapter } from '../adapters/zogzogSoundLibraryAdapter.mjs';

// ─── APPLICATION LAYER ────────────────────────────────────────
// Логика /zogzog: случайный смешной звук из Warcraft с подписью
export const zogzogCommandService = {
  lastSoundByChat: new Map(), // chatId → file: чтобы не повторять звук два раза подряд

  async replyRandomSound(chatId) {
    const sounds = await zogzogSoundLibraryAdapter.getAll();
    const sound = this.pickRandom(sounds, this.lastSoundByChat.get(chatId));
    this.lastSoundByChat.set(chatId, sound.file);

    return telegramBotApiAdapter.sendAudio(chatId, {
      filePath: sound.filePath,
      title: sound.title,
      performer: sound.performer,
      caption: `🔊 «${sound.title}» — ${sound.performer}`,
    });
  },

  // Случайный звук, но не тот же, что в прошлый раз
  pickRandom(sounds, lastFile) {
    const pool = sounds.length > 1 ? sounds.filter((sound) => sound.file !== lastFile) : sounds;
    return pool[Math.floor(Math.random() * pool.length)];
  },
};
