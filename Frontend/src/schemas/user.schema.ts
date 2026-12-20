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

const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const RESUME_MIME_TYPES = ["application/pdf"] as const;

export const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_BANNER_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_RESUME_BYTES = 10 * 1024 * 1024; // 10 MB

export const getPresignedUploadUrlSchema = z
  .object({
    purpose: z.enum(["AVATAR", "BACKGROUNDIMAGE", "RESUME"]),
    fileName: z
      .string()
      .trim()
      .min(1, "File name is required")
      .max(150, "File name is too long"),
    mimeType: z.string().trim().min(1, "MIME type is required"),
    fileSize: z.coerce
      .number()
      .int("File size must be an integer")
      .positive("File size must be greater than 0"),
  })
  .superRefine((data, ctx) => {
    if (data.purpose === "AVATAR") {
      if (!IMAGE_MIME_TYPES.includes(data.mimeType as (typeof IMAGE_MIME_TYPES)[number])) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["mimeType"],
          message: "Only JPEG, PNG, and WEBP images are allowed for avatars.",
        });
      }
      if (data.fileSize > MAX_AVATAR_BYTES) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["fileSize"],
          message: "Avatar size must not exceed 5 MB.",
        });
      }
    }

    if (data.purpose === "BACKGROUNDIMAGE") {
      if (!IMAGE_MIME_TYPES.includes(data.mimeType as (typeof IMAGE_MIME_TYPES)[number])) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["mimeType"],
          message: "Only JPEG, PNG, and WEBP images are allowed for background images.",
        });
      }
      if (data.fileSize > MAX_BANNER_BYTES) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["fileSize"],
          message: "Background image size must not exceed 10 MB.",
        });
      }
    }

    if (data.purpose === "RESUME") {
      if (!RESUME_MIME_TYPES.includes(data.mimeType as (typeof RESUME_MIME_TYPES)[number])) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["mimeType"],
          message: "Only PDF files are allowed for resumes.",
        });
      }
      if (data.fileSize > MAX_RESUME_BYTES) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["fileSize"],
          message: "Resume size must not exceed 10 MB.",
        });
      }
    }
  });

export const confirmPresignedUploadSchema = z
  .object({
    purpose: z.enum(["AVATAR", "BACKGROUNDIMAGE", "RESUME"]),
    key: z
      .string()
      .trim()
      .min(1, "S3 object key is required")
      .max(300, "S3 object key is too long"),
    fileName: z.string().trim().min(1).max(150),
  })
  .superRefine((data, ctx) => {
    if (data.purpose === "RESUME" && !data.fileName) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["fileName"],
        message: "fileName is required when confirming a resume upload.",
      });
    }
  });
