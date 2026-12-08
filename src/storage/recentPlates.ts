import AsyncStorage from "@react-native-async-storage/async-storage";
import { MOCK_MODE, MOCK_RECENT_PLATES } from "@/src/mock/config";

/**
 * "Últimas placas" do P02: placas buscadas neste aparelho, da mais recente
 * para a mais antiga. Ficam só no aparelho (não há rota no backend).
 */
const KEY = "recentPlates";
const MAX = 4;

export const recentPlates = {
  async get(): Promise<string[]> {
    const stored = await AsyncStorage.getItem(KEY);
    if (stored === null) return MOCK_MODE ? [...MOCK_RECENT_PLATES] : [];
    try {
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed.filter((p) => typeof p === "string") : [];
    } catch {
      return [];
    }
  },

  async add(plate: string): Promise<string[]> {
    const current = await recentPlates.get();
    const next = [plate, ...current.filter((p) => p !== plate)].slice(0, MAX);
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
    return next;
  },

  async replace(oldPlate: string, newPlate: string): Promise<void> {
    const current = await recentPlates.get();
    const next = current.map((p) => (p === oldPlate ? newPlate : p));
    await AsyncStorage.setItem(KEY, JSON.stringify([...new Set(next)]));
  },
};
