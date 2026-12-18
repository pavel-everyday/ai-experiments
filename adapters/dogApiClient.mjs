// ─── ADAPTERS LAYER ───────────────────────────────────────────
// Только вызовы Dog CEO (без ключа). Логики бота нет.
// Дока: https://dog.ceo/dog-api/documentation/random

// Сервис завис → ошибка, иначе пользователь не получит ответа (spec 05-dog NFR-3)
const REQUEST_TIMEOUT_MS = 5000;

export const dogApiClient = {
  // Случайное фото → адрес картинки
  async getRandomPhoto() {
    const res = await fetch('https://dog.ceo/api/breeds/image/random', {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`dog.ceo: HTTP ${res.status}`);

    const data = await res.json();
    if (data.status !== 'success' || !data.message) {
      throw new Error(`dog.ceo: неожиданный ответ (status: ${data.status})`);
    }
    return data.message;
  },
};
