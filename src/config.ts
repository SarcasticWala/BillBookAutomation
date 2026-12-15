import * as dotenv from "dotenv";

dotenv.config();

export const FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:5173";
export const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:5000";

export const SEED_EMAIL = process.env.SEED_USER_EMAIL ?? "dev@local.test";
export const SEED_PASSWORD = process.env.SEED_USER_PASSWORD ?? "Password123!";

// billbook_frontend/src/api/authApi.ts (or equivalent) posts here — shared so
// tests can watch for / intercept the exact same request the app sends.
export const LOGIN_API_PATH = "/api/auth/login";

// billbook_frontend/src/config/api.ts — must match exactly, it's the
// sessionStorage key the app reads its JWT from.
export const TOKEN_STORAGE_KEY = "billbook_token";
