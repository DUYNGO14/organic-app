type ContactStepInput = {
  useOtherContact: boolean;
  contactPhone: string;
  accountPhone: string;
  accountEmail: string;
  contactEmailVerified: boolean;
};

type ContactStepIssue =
  | { kind: "phone"; message: string }
  | { kind: "notice"; title: string; message: string };

export function sellerContactStepIssue(input: ContactStepInput): ContactStepIssue | null {
  if (!input.useOtherContact && !input.accountPhone && !input.contactPhone.trim()) {
    return { kind: "phone", message: "Vui lòng nhập số điện thoại liên hệ" };
  }
  if (!input.useOtherContact && !input.accountEmail) {
    return {
      kind: "notice",
      title: "Thiếu email tài khoản",
      message: "Tài khoản hiện tại chưa có email liên hệ. Vui lòng cập nhật hồ sơ trước khi đăng ký bán hàng.",
    };
  }
  if (input.useOtherContact && !input.contactEmailVerified) {
    return {
      kind: "notice",
      title: "Email chưa được xác minh",
      message: "Vui lòng gửi mã và xác minh email liên hệ trước khi tiếp tục.",
    };
  }
  return null;
}
