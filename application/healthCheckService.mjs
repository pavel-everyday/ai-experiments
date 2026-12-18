// ─── APPLICATION LAYER ────────────────────────────────────────
// Состояние сервера для GET /ping и GET /health
const SECONDS_IN_MINUTE = 60;

export const healthCheckService = {
  getStatus() {
    return { pong: true, uptimeSec: Math.round(process.uptime()) };
  },

  // uptimeMin — полных минут со старта сервера
  getHealth() {
    return { status: 'ok', uptimeMin: Math.floor(process.uptime() / SECONDS_IN_MINUTE) };
  },
};
