// import {email, object, z} from 'zod'


// export const updateUserValidator = z.object({

// })
import { z } from "zod";

export const searchUsersValidator = z.object({
    q: z
        .string()
        .trim()
        .min(1, "Search query is required")
        .max(50, "Search query is too long")
        .transform((val) => val.toLowerCase()),
    limit: z.coerce.number().int().min(1).max(10).default(8),
});