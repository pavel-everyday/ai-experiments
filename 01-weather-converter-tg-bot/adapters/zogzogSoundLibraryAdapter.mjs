import { readFile } from 'node:fs/promises';

// ─── ADAPTERS LAYER ───────────────────────────────────────────
// Библиотека звуков для /zogzog: assets/zogzog-sounds/sounds.json + mp3-файлы.
// Новый звук = положить mp3 в папку + строка в sounds.json.
const SOUNDS_DIR = new URL('../assets/zogzog-sounds/', import.meta.url);

export const zogzogSoundLibraryAdapter = {
  sounds: null, // список читаем с диска один раз

  // [{ file, title, performer, filePath }]
  async getAll() {
    if (!this.sounds) {
      const list = JSON.parse(await readFile(new URL('sounds.json', SOUNDS_DIR), 'utf8'));
      this.sounds = list.map((sound) => ({ ...sound, filePath: new URL(sound.file, SOUNDS_DIR) }));
    }
    return this.sounds;
  },
};
