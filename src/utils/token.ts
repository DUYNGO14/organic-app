import { storage } from "@/utils/secure-store";
import { Platform } from "react-native";

const TOKEN_KEY = "auth.tokens";
export type SessionTokens = {
  accessToken: string;
  refreshToken: string;
  refreshPending?: boolean;
  storefrontBaseUrl: string;
  profile: { userId: string; name?: string; email: string };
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

export const markRefreshPending = (expectedGeneration: number) =>
  serialize(async () => {
    const previous = await readTokens();
    if (generation !== expectedGeneration || !previous || previous.refreshPending) return false;
    await writeTokens({ ...previous, refreshPending: true });
    return true;
  });

export const replaceTokens = (expectedGeneration: number, tokens: Pick<SessionTokens, "accessToken" | "refreshToken">) =>
  serialize(async () => {
    const previous = await readTokens();
    if (generation !== expectedGeneration || !previous) return false;
    await writeTokens({ ...previous, ...tokens, refreshPending: false });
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
