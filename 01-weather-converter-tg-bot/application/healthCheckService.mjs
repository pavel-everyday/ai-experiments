// ─── APPLICATION LAYER ────────────────────────────────────────
// Состояние сервера для GET /ping
export const healthCheckService = {
  getStatus() {
    return { pong: true, uptimeSec: Math.round(process.uptime()) };
  },
};
