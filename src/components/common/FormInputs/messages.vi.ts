export const inputMessagesVi = {
  required: (label: string) => `Vui lòng nhập ${label.toLowerCase()}`,
  email: "Email không đúng định dạng",
  phone: "Số điện thoại không hợp lệ",
  passwordMin: "Mật khẩu phải có ít nhất 8 ký tự",
  dateRange: "Ngày đã chọn nằm ngoài khoảng cho phép",
  choose: "-- Chọn --",
  cancel: "Hủy",
  done: "Xong",
  chooseDate: "Chọn ngày",
  chooseTime: "Chọn giờ",
} as const;
