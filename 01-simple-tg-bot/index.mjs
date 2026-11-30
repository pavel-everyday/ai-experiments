import { presentationLayer } from './presentation/presentationLayer.mjs';

// Загружаем переменные из .env в process.env (встроено в Node 20.12+)
process.loadEnvFile(new URL('.env', import.meta.url));

if (!process.env.TELEGRAM_BOT_TOKEN) throw new Error('TELEGRAM_BOT_TOKEN не задан в .env');

presentationLayer.start();
