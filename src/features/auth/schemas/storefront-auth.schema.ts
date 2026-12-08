import { z } from "zod";

export const registrationPurpose = "REGISTER_EMAIL" as const;
const userId = z.string().min(1);
const datetime = z.iso.datetime({ offset: true });

export const registrationSchema = z.object({
  userId,
  status: z.literal("PENDING_VERIFICATION"),
});

export const emailOtpSchema = z.object({
  purpose: z.literal(registrationPurpose),
  requestId: z.string().min(1),
  expiresAt: datetime,
  codeExpiresAt: datetime,
  resendAt: datetime,
});

export const emailVerifiedSchema = z.object({
  purpose: z.literal(registrationPurpose),
  userId,
  status: z.literal("ACTIVE"),
  sessionStatus: z.literal("LOGIN_REQUIRED"),
});

export const loginUserSchema = z.object({
  userId,
  fullname: z.string().nullish(),
  displayName: z.string().nullish(),
  email: z.email().nullish(),
  status: z.literal("ACTIVE"),
});

export const sessionSchema = z.object({
  userId,
  sessionId: z.string().min(1),
  expiresAt: datetime,
  sessionStatus: z.literal("AUTHENTICATED"),
});

export const logoutSchema = z.object({ sessionStatus: z.literal("LOGGED_OUT") });
export type EmailOtp = z.infer<typeof emailOtpSchema>;
