import AsyncStorage from "@react-native-async-storage/async-storage";

export const AUTH_STORAGE_KEYS = {
  token: "userToken",
  userId: "userId",
  username: "username",
} as const;

export const authStorage = {
  setToken: async (token: string) => {
    await AsyncStorage.setItem(AUTH_STORAGE_KEYS.token, token);
  },
  getToken: async () => {
    return AsyncStorage.getItem(AUTH_STORAGE_KEYS.token);
  },
  setUserId: async (id: string) => {
    await AsyncStorage.setItem(AUTH_STORAGE_KEYS.userId, id);
  },
  getUserId: async () => {
    return AsyncStorage.getItem(AUTH_STORAGE_KEYS.userId);
  },
  setUsername: async (username: string) => {
    await AsyncStorage.setItem(AUTH_STORAGE_KEYS.username, username);
  },
  getUsername: async () => {
    return AsyncStorage.getItem(AUTH_STORAGE_KEYS.username);
  },
  clear: async () => {
    await AsyncStorage.multiRemove([
      AUTH_STORAGE_KEYS.token,
      AUTH_STORAGE_KEYS.userId,
      AUTH_STORAGE_KEYS.username,
      "userData",
    ]);
  },
};
