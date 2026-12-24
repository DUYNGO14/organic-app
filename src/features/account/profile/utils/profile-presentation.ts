import type { AuthSession } from "@/types/user";

export function profileIdentity(session: AuthSession | null) {
  const phone = session?.phone ?? session?.userData?.phone;
  const digits = phone?.replace(/\D/g, "");
  const masked = digits && digits.length >= 7 ? `${digits.slice(0, 3)}••••${digits.slice(-3)}` : phone;
  return { name: session?.userData?.name?.trim() || "Thành viên ADIGO", contact: masked || session?.userData?.email || "Cập nhật thông tin liên hệ" };
}

export function profileMembership(userId?: string) {
  return userId === "demo-repeat-buyer" ? { points: 1250, nextLevel: 1500, tier: "Thành viên Vàng", nextTier: "Kim cương" } : null;
}
