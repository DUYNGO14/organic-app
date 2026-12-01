import { dummyJsonUrl } from "@/config/env";
import api, { tokenPairSchema } from "@/lib/api";
import { currentUserSchema } from "../schemas/auth-user.schema";
import type { LoginInput } from "../schemas/auth.schema";

export async function login({ identifier, password }: LoginInput) {
  const { data } = await api.post("/auth/login", { username: identifier, password }, {
    baseURL: dummyJsonUrl,
  });
  return tokenPairSchema.parse(data);
}

export async function getCurrentUser(signal?: AbortSignal) {
  const { data } = await api.get("/auth/me", { baseURL: dummyJsonUrl, signal });
  return currentUserSchema.parse(data);
}
