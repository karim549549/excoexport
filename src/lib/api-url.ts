/** Address of the backend, read on the server only. The browser calls /api, see next.config.ts. */
export const API_URL = process.env.API_URL ?? "http://localhost:4000";
