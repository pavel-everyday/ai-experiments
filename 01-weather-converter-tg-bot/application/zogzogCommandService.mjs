import { zogzogSoundRepository } from '../adapters/zogzogSoundRepository.mjs';

// ─── APPLICATION LAYER ────────────────────────────────────────
// Логика /zogzog: случайный смешной звук из Warcraft. Подпись и отправка — в presentation.
export const zogzogCommandService = {
  lastSoundByChat: new Map(), // chatId → file: чтобы не повторять звук два раза подряд

  // → { ok: true, sound: { file, title, performer, filePath } }
  async pickSound({ chatId }) {
    const sounds = await zogzogSoundRepository.getAll();
    const sound = this.pickRandom(sounds, this.lastSoundByChat.get(chatId));
    this.lastSoundByChat.set(chatId, sound.file);
    return { ok: true, sound };
  },

  // Случайный звук, но не тот же, что в прошлый раз
  pickRandom(sounds, lastFile) {
    const pool = sounds.length > 1 ? sounds.filter((sound) => sound.file !== lastFile) : sounds;
    return pool[Math.floor(Math.random() * pool.length)];
  },
};
