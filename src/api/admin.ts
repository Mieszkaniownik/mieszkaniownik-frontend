import { apiDelete, apiGet, apiPatch, apiPost } from "./api";

export interface ScraperState {
  enabled: boolean;
  updatedAt?: string;
  updatedBy?: string;
  running?: boolean;
  runStartedAt?: string;
  lastRunAt?: string;
  lastFinishedAt?: string;
  lastStatus?: string;
  lastTrigger?: string;
  lastError?: string | null;
  lastDurationMs?: number;
}

export interface ScraperQueueCounts {
  waiting?: number;
  active?: number;
  completed?: number;
  failed?: number;
  paused?: number;
}

export interface ScraperStatus {
  state: ScraperState;
  running: boolean;
  queues: Record<string, ScraperQueueCounts>;
}

export interface OtodomAuthStatus {
  configured: boolean;
  authenticated: boolean;
  expiresAt?: number;
  cookieCount?: number;
}

export interface OtodomCookieImportResult {
  success: boolean;
  message: string;
  cookieCount: number;
  hasRefreshToken: boolean;
  expiresAt: string;
}

export interface AdminOverviewData {
  database: {
    users: number;
    offers: number;
    alerts: number;
    matches: number;
    notifications: number;
  };
  redis: { ok: boolean; latencyMs?: number };
  email: {
    transporterReady: boolean;
    oauthConfigured: boolean;
    oauthTokenValid: boolean;
  };
  discord: { connected: boolean };
  scraper: ScraperState;
  users: Record<string, number>;
  alerts: Record<string, number>;
}

export interface AdminUser {
  id: number;
  email: string;
  username?: string | null;
  active: boolean;
  role: string;
}

export interface AdminUsersPage {
  users: AdminUser[];
  total: number;
}

export interface AdminOffer {
  id: number;
  title: string;
  city: string;
  price: number | string;
  link: string;
}

export interface AdminOffersPage {
  offers: AdminOffer[];
  total: number;
}

export interface AdminAuditEntry {
  id: number;
  createdAt: string;
  actorEmail?: string;
  action: string;
  payload?: unknown;
}

export const getAdminOverview = (): Promise<AdminOverviewData> =>
  apiGet("/admin/overview");

export const getAdminUsers = (
  search = "",
  page = 1,
  limit = 20,
): Promise<AdminUsersPage> => {
  const params = new URLSearchParams();
  if (search.trim() !== "") {
    params.append("search", search.trim());
  }
  params.append("page", String(page));
  params.append("limit", String(limit));
  return apiGet(`/admin/users?${params.toString()}`);
};

export const updateUserRole = (email: string, role: string): Promise<unknown> =>
  apiPatch(`/admin/users/${encodeURIComponent(email)}/role`, { role });

export const getAdminAudit = (limit = 100): Promise<AdminAuditEntry[]> =>
  apiGet(`/admin/audit?limit=${limit}`);

export const getScraperStatus = (): Promise<ScraperStatus> =>
  apiGet("/scraper/status");

export const startScraper = (): Promise<unknown> => apiPost("/scraper/start");

export const stopScraper = (): Promise<unknown> => apiPost("/scraper/stop");

export const runScraperOnce = (): Promise<unknown> =>
  apiPost("/scraper/run-once");

export const getOtodomAuthStatus = (): Promise<OtodomAuthStatus> =>
  apiGet("/scraper/otodom-auth/status");

export const refreshOtodomAuth = (): Promise<unknown> =>
  apiPost("/scraper/otodom-auth/refresh");

export const clearOtodomAuth = (): Promise<unknown> =>
  apiPost("/scraper/otodom-auth/clear");

export const importOtodomCookies = (
  cookies: unknown,
): Promise<OtodomCookieImportResult> =>
  apiPost("/scraper/otodom-auth/import", { cookies });

export const getOffers = (page = 1, limit = 50): Promise<AdminOffersPage> => {
  const params = new URLSearchParams();
  params.append("page", String(page));
  params.append("limit", String(limit));
  return apiGet(`/offers?${params.toString()}`);
};

export const deleteAllOffers = (): Promise<{ deleted: number }> =>
  apiDelete("/admin/offers");

export const deleteOffer = (id: number): Promise<unknown> =>
  apiDelete(`/offers/${id}`);
