const STORAGE_USER_ID_KEY = "property-declaration-storage-user-id";

export function setStorageUserId(userId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(STORAGE_USER_ID_KEY, userId);
  } catch {
    // Storage may be disabled; persistence helpers will then stay inactive.
  }
}

export function clearStorageUserId(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(STORAGE_USER_ID_KEY);
  } catch {
    // Ignore unavailable storage during logout.
  }
}

export function getUserScopedStorageKey(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    const userId = window.sessionStorage.getItem(STORAGE_USER_ID_KEY);
    return userId ? `${key}:${encodeURIComponent(userId)}` : null;
  } catch {
    return null;
  }
}
