import { env } from "@/config/env";
import api, { tokenPairSchema } from "@/lib/axios";
import { i18n } from "@/localization";
import { z } from "zod";
import type { LoginInput, RegisterInput } from "@/features/auth/schemas/auth.schema";
import {
  emailOtpSchema, emailVerifiedSchema, loginUserSchema, logoutSchema,
  registrationPurpose, registrationSchema, sessionSchema,
} from "@/features/auth/schemas/storefront-auth.schema";

const loginResponseSchema = tokenPairSchema.extend({
  sessionStatus: z.literal("AUTHENTICATED"),
  user: loginUserSchema,
});

function parseResponse<T>(body: unknown, code: string, schema: z.ZodType<T>) {
  return z.object({
    success: z.literal(true),
    code: z.literal(code),
    data: schema,
  }).parse(body).data;
}

function getBaseUrl() {
  const baseUrl = env.EXPO_PUBLIC_API_URL;
  if (!baseUrl) throw new Error(i18n.t("auth.theAppIsNotConnectedTo"));
  if (!/^https:/i.test(baseUrl) && !__DEV__) {
    throw new Error(i18n.t("auth.theAuthenticationServerMustUseHttps"));
  }
  return baseUrl;
}

async function post<T>(path: string, body: object | undefined, code: string, schema: z.ZodType<T>) {
  const { data } = await api.post<unknown>(path, body, { baseURL: getBaseUrl() });
  return parseResponse(data, code, schema);
}

export function login({ email, password }: LoginInput) {
  return post("/auth/login", { username: email, password }, "LOGIN_SUCCESS", loginResponseSchema);
}

export function register({ email, name, password }: RegisterInput) {
  return post("/auth/register", { fullname: name, username: email, password },
    "REGISTRATION_VERIFICATION_REQUIRED", registrationSchema);
}

export function sendEmailOtp(email: string) {
  return post("/email/send-otp", { username: email, purpose: registrationPurpose },
    "VERIFICATION_CODE_SENT", emailOtpSchema);
}

export function verifyEmailOtp(requestId: string, code: string) {
  return post("/email/verify-otp", { requestId, code, purpose: registrationPurpose },
    "EMAIL_VERIFIED", emailVerifiedSchema);
}

export async function getSession(signal?: AbortSignal) {
  const { data } = await api.get<unknown>("/auth/session", { baseURL: getBaseUrl(), signal });
  return parseResponse(data, "SESSION_VALID", sessionSchema);
}

export function logout() {
  return post("/auth/logout", undefined, "LOGOUT_SUCCESS", logoutSchema);
}
