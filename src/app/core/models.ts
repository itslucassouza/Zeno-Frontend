// ─── Auth ────────────────────────────────────────────────────────────────────

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

// ─── Plans ───────────────────────────────────────────────────────────────────

export type PlanName = 'basic' | 'gold' | 'diamond';

export interface Plan {
  id: string;
  name: PlanName;
  displayName: string;
  storageLimitBytes: string;
  maxFileSizeBytes: string;
  maxBandwidthBytes: string;
  maxConcurrentUploads: number;
  priceCents: number;
  currency: string;
}

// ─── User ─────────────────────────────────────────────────────────────────────

export interface Subscription {
  status: 'active' | 'cancelled' | 'expired';
  startedAt: string;
  expiresAt: string | null;
  plan: Plan;
}

export interface User {
  id: string;
  email: string;
  name: string;
  storageUsed: string;
  createdAt: string;
  subscription: Subscription | null;
}

// ─── Folders ─────────────────────────────────────────────────────────────────

export interface Folder {
  id: string;
  name: string;
  createdAt: string;
  _count: { videos: number };
}

// ─── Videos ──────────────────────────────────────────────────────────────────

export type VideoStatus = 'pending' | 'uploading' | 'ready' | 'failed';

export interface Video {
  id: string;
  title: string;
  folderId: string | null;
  sizeBytes: string;
  mimeType: string | null;
  status: VideoStatus;
  createdAt: string;
  url?: string | null;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function formatBytes(bytes: number | string): string {
  const n = typeof bytes === 'string' ? parseInt(bytes, 10) : bytes;
  if (n >= 1024 ** 3) return `${(n / 1024 ** 3).toFixed(2)} GB`;
  if (n >= 1024 ** 2) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${(n / 1024).toFixed(0)} KB`;
}

// ─── Legacy (mantidos para compatibilidade) ───────────────────────────────────

/** @deprecated usar User */
export type PlanId = 'basic' | 'gold';

/** @deprecated usar User */
export interface UserProfile {
  name: string;
  age: number;
  plan: PlanId;
}

/** @deprecated usar Video */
export interface VideoItem {
  id: string;
  title: string;
  folderId: string;
  sizeBytes: number;
}

/** @deprecated usar Folder */
export interface FolderItem {
  id: string;
  name: string;
  videoIds: string[];
}

export const PLAN_LIMITS_BYTES: Record<PlanId, number> = {
  basic: 5 * 1024 * 1024 * 1024,
  gold: 50 * 1024 * 1024 * 1024,
};
