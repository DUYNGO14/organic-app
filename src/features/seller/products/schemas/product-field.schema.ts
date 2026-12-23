import { z } from "zod";
export const sellerProductFieldSchema = z
  .object({
    id: z.string(),
    fieldId: z.string(),
    group: z.string(),
    sortOrder: z.number(),
    required: z.boolean(),
    field: z
      .object({
        id: z.string(),
        name: z.string(),
        code: z.string(),
        section: z.enum(["ATTRIBUTE", "COMPLIANCE"]),
        dataType: z.enum([
          "TEXT",
          "TEXTAREA",
          "INTEGER",
          "DECIMAL",
          "BOOLEAN",
          "SELECT",
          "MULTI_SELECT",
          "DATE",
          "NUMBER_WITH_UNIT",
          "IMAGE",
          "FILE",
        ]),
        placeholder: z.string().optional(),
        helpText: z.string().optional(),
        allowCustomValue: z.boolean().optional(),
        defaultValue: z.array(z.string()).optional(),
        validation: z.record(z.string(), z.unknown()).optional(),
        unitConfig: z
          .object({
            units: z.array(
              z.object({
                code: z.string(),
                name: z.string(),
                symbol: z.string(),
              }),
            ),
            defaultUnit: z.string().optional(),
          })
          .nullable()
          .optional(),
        options: z
          .array(
            z.object({ id: z.string(), label: z.string(), value: z.string() }),
          )
          .default([]),
      })
      .passthrough(),
  })
  .passthrough();

