import { z } from "zod";

export const profileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "account.profileNameRequired")
    .max(80, "account.profileNameTooLong"),
  phone: z.string().trim().refine((value) => {
    if (!value) return true;
    const normalized = value.replace(/[\s().-]/g, "");
    return /^(?:0[35789]\d{8}|\+?84[35789]\d{8})$/.test(normalized);
  }, "account.profilePhoneInvalid"),
  email: z.string().trim().refine(
    (value) => !value || z.email().safeParse(value).success,
    "account.profileEmailInvalid",
  ),
  birthDate: z.string().refine((value) => {
    if (!value) return true;
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
    if (!match) return false;
    const [, day, month, year] = match;
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    return date.getDate() === Number(day)
      && date.getMonth() + 1 === Number(month)
      && date.getFullYear() === Number(year)
      && date <= new Date();
  }, "account.profileBirthDateInvalid"),
  gender: z.union([z.enum(["Nữ", "Nam", "Khác"]), z.literal("")]),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
