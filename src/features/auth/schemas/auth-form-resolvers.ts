import { createAuthFormResolver } from "@/features/auth/schemas/auth-form-resolver";
import { loginSchema,registerSchema,type LoginInput,type RegisterInput } from "@/features/auth/schemas/auth.schema";

export type AuthCredentials = LoginInput | RegisterInput;

export type AuthFields = RegisterInput;

export const loginResolver = createAuthFormResolver<AuthFields, AuthCredentials>(loginSchema);

export const registerResolver = createAuthFormResolver<AuthFields, AuthCredentials>(registerSchema);
