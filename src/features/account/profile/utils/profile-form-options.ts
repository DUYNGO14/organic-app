
export const genders = [
  { value: "Nữ", label: "account.profileGenderFemale" },
  { value: "Nam", label: "account.profileGenderMale" },
  { value: "Khác", label: "account.profileGenderOther" },
] as const;

export function formatBirthDate(date: Date) {
  return [date.getDate(), date.getMonth() + 1, date.getFullYear()]
    .map((part, index) => (index < 2 ? String(part).padStart(2, "0") : part))
    .join("/");
}
