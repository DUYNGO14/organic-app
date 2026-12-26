import { createContext, useContext, useState, type PropsWithChildren } from "react";
import type { EmailOtp } from "@/features/auth/schemas/storefront-auth.schema";

export type PendingEmailVerification = {
  email: string;
  otp?: EmailOtp;
  sendError?: string;
};

const EmailVerificationContext = createContext<{
  challenge: PendingEmailVerification | null;
  setChallenge: (challenge: PendingEmailVerification | null) => void;
  loginEmail: string;
  setLoginEmail: (email: string) => void;
} | null>(null);

export function EmailVerificationProvider({ children }: PropsWithChildren) {
  const [challenge, setChallenge] = useState<PendingEmailVerification | null>(null);
  const [loginEmail, setLoginEmail] = useState("");
  return (
    <EmailVerificationContext.Provider value={{ challenge, setChallenge, loginEmail, setLoginEmail }}>
      {children}
    </EmailVerificationContext.Provider>
  );
}

export function useEmailVerification() {
  const value = useContext(EmailVerificationContext);
  if (!value) throw new Error("Email verification requires EmailVerificationProvider.");
  return value;
}
