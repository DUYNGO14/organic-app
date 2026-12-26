import { useMutation } from "@tanstack/react-query";
import { register, sendEmailOtp, verifyEmailOtp } from "@/features/auth/api/auth.api";

const options = { meta: { silent: true }, gcTime: 0, networkMode: "always", retry: false } as const;

export function useRegister() {
  return useMutation({ ...options, mutationFn: register });
}

export function useSendEmailOtp() {
  return useMutation({ ...options, mutationFn: sendEmailOtp });
}

export function useVerifyEmailOtp() {
  return useMutation({
    ...options,
    mutationFn: ({ requestId, code }: { requestId: string; code: string }) => verifyEmailOtp(requestId, code),
  });
}
