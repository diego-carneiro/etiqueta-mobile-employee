import AsyncStorage from "@react-native-async-storage/async-storage";

export const AUTH_STORAGE_KEYS = {
  token: "userToken",
  userId: "userId",
  username: "username",
  expiresAt: "sessionExpiresAt",
} as const;

export interface SessionData {
  token: string;
  userId: string;
  username: string;
  /** Duração da sessão em minutos (`sessionTimeout` do login). */
  sessionTimeoutMinutes?: number;
}

export const authStorage = {
  /** Salva tudo o que o login devolve, de uma vez. */
  saveSession: async ({ token, userId, username, sessionTimeoutMinutes }: SessionData) => {
    const entries: [string, string][] = [
      [AUTH_STORAGE_KEYS.token, token],
      [AUTH_STORAGE_KEYS.userId, userId],
      [AUTH_STORAGE_KEYS.username, username],
    ];
    if (sessionTimeoutMinutes && sessionTimeoutMinutes > 0) {
      const expiresAt = Date.now() + sessionTimeoutMinutes * 60_000;
      entries.push([AUTH_STORAGE_KEYS.expiresAt, String(expiresAt)]);
    }
    await AsyncStorage.multiSet(entries);
  },
  getToken: async () => AsyncStorage.getItem(AUTH_STORAGE_KEYS.token),
  getUserId: async () => AsyncStorage.getItem(AUTH_STORAGE_KEYS.userId),
  getUsername: async () => AsyncStorage.getItem(AUTH_STORAGE_KEYS.username),
  /** Token salvo e ainda dentro do prazo da sessão; senão, null. */
  getValidToken: async () => {
    const [[, token], [, expiresAt]] = await AsyncStorage.multiGet([
      AUTH_STORAGE_KEYS.token,
      AUTH_STORAGE_KEYS.expiresAt,
    ]);
    if (!token) return null;
    if (expiresAt && Date.now() >= Number(expiresAt)) return null;
    return token;
  },
  clear: async () => {
    await AsyncStorage.multiRemove([
      ...Object.values(AUTH_STORAGE_KEYS),
      "userData",
    ]);
  },
};
