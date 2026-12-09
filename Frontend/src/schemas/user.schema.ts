import { z } from "zod";

export const searchUsersQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .transform((val) => val.replace(/^@+/, ""))
    .pipe(z.string().min(1, "Username query is required").max(50)),
  limit: z.coerce.number().int().min(1).max(20).default(8),
});

export type SearchUsersQuery = z.input<typeof searchUsersQuerySchema>;