import { isPersonName } from "@/utils/text-validation";
import { z } from "zod";
import { isStrongPassword } from "@/features/auth/schemas/password-strength";

const emailSchema = z
  .string()
  .trim()
  .min(1, "auth.enterYourEmailAddress")
  .max(254, "auth.enterAValidEmailAddress")
  .pipe(z.email("auth.enterAValidEmailAddress"));
const passwordSchema = z.string().min(1, "auth.enterYourPassword").max(1024, "auth.passwordTooLong");
const newPasswordSchema = passwordSchema.refine(
  isStrongPassword,
  "auth.yourPasswordMustBeRatedStrong",
);

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const registerSchema = z
  .object({
    email: emailSchema,
    name: z.string().trim().min(1, "auth.enterYourFullName").max(150, "auth.nameTooLong").refine((value) => value === "" || isPersonName(value), "auth.nameInvalidCharacters"),
    password: newPasswordSchema,
    confirmation: z.string().min(1, "auth.reEnterYourPassword"),
  })
  .refine(({ password, confirmation }) => password === confirmation, {
    path: ["confirmation"],
    error: "auth.thePasswordsDonTMatch",
  });

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z
  .object({
    password: newPasswordSchema,
    confirmation: z.string().min(1, "auth.reEnterYourNewPassword"),
  })
  .refine(({ password, confirmation }) => password === confirmation, {
    path: ["confirmation"],
    error: "auth.thePasswordsDonTMatch",
  });

export const otpCodeSchema = z.string().regex(/^\d{6}$/, "auth.theVerificationCodeMustContain6");

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
