import { z } from "zod";

export const signupSchema = z.object({
    username: z.string().min(2).max(50),
    email: z.string().email().transform((str)=> str.toLowerCase().trim()),
    password: z
    .string()
    .min(8,"password must be at least 8 characters ")
    .max(50)

}).strict()
export const loginSchema = z.object({
    email: z.string().email().transform((str)=> str.toLowerCase().trim()),
    password: z
    .string()
    .min(8,"password must be at least 8 characters ")
    .max(50)

}).strict()
export const ResendVerificationSchema = z.object({
    email: z.string().email().transform((str)=> str.toLowerCase().trim())

}).strict()
