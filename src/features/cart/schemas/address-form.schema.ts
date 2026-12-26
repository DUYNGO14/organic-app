import { z } from "zod";

export const addressSchema = z
  .object({
    name: z.string().trim().min(2, "cart.enterTheRecipientSName"),
    phone: z
      .string()
      .transform((value) =>
        value.replace(/[^\d+]/g, "").replace(/^(?:\+84|0084|0)/, ""),
      )
      .pipe(
        z
          .string()
          .regex(/^[35789]\d{8}$/, "cart.enterAValidVietnamesePhoneNumber"),
      ),
    province: z.string().trim().min(2, "cart.enterTheProvinceOrCity"),
    district: z.string().trim(),
    divisionMode: z.enum(["current", "legacy"]),
    ward: z.string().trim().min(2, "cart.enterTheWardOrCommune"),
    address: z.string().trim().min(5, "cart.enterYourCompleteDeliveryAddress"),
    label: z.enum(["home", "office"]),
    note: z.string().trim().max(240, "cart.keepTheNoteTo240Characters"),
    makeDefault: z.boolean(),
  })
  .refine(
    (values) => values.divisionMode === "current" || values.district.length > 0,
    {
      path: ["district"],
      message: "cart.chooseADistrict",
    },
  );

export type AddressFormValues = z.input<typeof addressSchema>;

export type AddressTextField = "name" | "address" | "note";
