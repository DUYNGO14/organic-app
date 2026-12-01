import type { AuthSession } from "@/types/user";
import { storage } from "@/utils/secure-store";
import { Platform } from "react-native";

const TOKEN_KEY = "auth.tokens";
const LEGACY_KEY = "organic-auth-session";

export type SessionTokens = {
  accessToken: string;
  refreshToken?: string;
  legacySession?: AuthSession;
};

let cached: SessionTokens | null | undefined;
let queue = Promise.resolve();
let generation = 0;

function serialize<T>(operation: () => Promise<T>) {
  const result = queue.then(operation);
  queue = result.then(() => undefined, () => undefined);
  return result;
}

async function readTokens() {
  if (cached === undefined) {
    cached = Platform.OS === "web" ? null : await storage.getJSON<SessionTokens>(TOKEN_KEY);
  }
  return cached;
}

async function writeTokens(tokens: SessionTokens) {
  if (Platform.OS !== "web") await storage.setJSON(TOKEN_KEY, tokens);
  cached = tokens;
}

export const getTokenSnapshot = () =>
  serialize(async () => ({ tokens: await readTokens(), generation }));

export const saveTokens = (tokens: SessionTokens) =>
  serialize(async () => {
    await writeTokens(tokens);
    return ++generation;
  });

export const replaceTokens = (expectedGeneration: number, tokens: SessionTokens) =>
  serialize(async () => {
    if (generation !== expectedGeneration) return false;
    await writeTokens(tokens);
    return true;
  });

export const clearTokens = (expectedGeneration?: number) =>
  serialize(async () => {
    if (expectedGeneration !== undefined && generation !== expectedGeneration) return false;
    generation++;
    cached = null;
    if (Platform.OS !== "web") await storage.remove(TOKEN_KEY);
    return true;
  });

export const migrateLegacyTokens = (allowLegacy: boolean) =>
  serialize(async () => {
    if (Platform.OS === "web") return;
    const old = await storage.getJSON<SessionTokens & AuthSession>(LEGACY_KEY);
    if (allowLegacy && !(await readTokens()) && old?.accessToken && !old.accessToken.startsWith("demo-")) {
      await writeTokens({
        accessToken: old.accessToken,
        refreshToken: old.refreshToken,
        legacySession: { userData: old.userData, phone: old.phone },
      });
    }
    await storage.remove(LEGACY_KEY);
  });
