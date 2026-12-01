import type { MMKV } from "react-native-mmkv";
import type { StateStorage } from "zustand/middleware";

let instance: MMKV | null | undefined;
const memory = new Map<string, string>();

function getStorage() {
  if (instance === undefined) {
    try {
      // Nitro may throw as soon as the module loads in Expo Go.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { createMMKV } = require("react-native-mmkv") as typeof import("react-native-mmkv");
      instance = createMMKV({ id: "adigo.preferences" });
    } catch {
      instance = null;
    }
  }
  return instance;
}

export const mmkvStorage: StateStorage = {
  getItem(key) {
    const stored = tryStorage((store) => store.getString(key) ?? null);
    if (stored === undefined) return memory.get(key) ?? null;
    if (stored === null) memory.delete(key);
    else memory.set(key, stored);
    return stored;
  },
  setItem(key, value) {
    memory.set(key, value);
    tryStorage((store) => store.set(key, value));
  },
  removeItem(key) {
    memory.delete(key);
    tryStorage((store) => store.remove(key));
  },
};

function tryStorage<T>(operation: (store: MMKV) => T): T | undefined {
  const store = getStorage();
  if (!store) return undefined;
  try {
    return operation(store);
  } catch {
    instance = null;
  }
}
