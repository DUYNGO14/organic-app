import { isPersonName } from "@/utils/text-validation";
import { isAdultBirthDate, parseBirthDate } from "../../shared/utils/age-validation";
import { isValidPhoneNumber } from "libphonenumber-js";
import { z } from "zod";

export const profileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "account.profileNameRequired")
    .max(80, "account.profileNameTooLong")
    .refine((value) => value === "" || isPersonName(value), "account.profileNameInvalidCharacters"),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || isValidPhoneNumber(value, "VN"),
      "account.profilePhoneInvalid",
    ),
  email: z
    .string()
    .trim()
    .refine(
      (value) => !value || z.email().safeParse(value).success,
      "account.profileEmailInvalid",
    ),
  birthDate: z.string()
    .refine((value) => value === "" || parseBirthDate(value) !== null, "account.profileBirthDateInvalid")
    .refine((value) => {
      const date = parseBirthDate(value);
      return date === null || isAdultBirthDate(date);
    }, "account.profileBirthDateUnder18"),
  gender: z.union([z.enum(["Nữ", "Nam", "Khác"]), z.literal("")]),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
