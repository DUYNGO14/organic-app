import { z } from "zod";

export const currentUserSchema = z.object({
  id: z.number().int().positive(),
  username: z.string().min(1),
  email: z.email(),
  firstName: z.string(),
  lastName: z.string(),
  phone: z.string().optional(),
  image: z.string().optional(),
});

export type CurrentUser = z.infer<typeof currentUserSchema>;
