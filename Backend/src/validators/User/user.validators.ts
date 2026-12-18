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


export const updateUserProfileValidator = z.object({
    displayName: z
        .string()
        .trim()
        .min(1, "Display name cannot be empty")
        .max(80, "Display name must be at most 80 characters")
        .optional(),
    headline: z
        .string()
        .trim()
        .max(140, "Headline must be at most 140 characters")
        .optional(),
    bio: z
        .string()
        .trim()
        .max(1000, "Bio must be at most 1000 characters")
        .optional(),
    techStack: z
        .array(
            z
                .string()
                .trim()
                .min(1, "Tech stack item cannot be empty")
                .max(50, "Tech stack item is too long")
        )
        .max(25, "You can add up to 25 technologies")
        .optional(),
})
.strict()
.refine((data) => Object.keys(data).length > 0, {
    message: "At least one profile field is required",
});


const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const RESUME_MIME_TYPES = ["application/pdf"] as const;

const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_BANNER_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_RESUME_BYTES = 10 * 1024 * 1024; // 10 MB

export const createPresignedUploadUrlValidator = z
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
                    message: "Avatar size must not exceed 2 MB.",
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
                    message: "Background image size must not exceed 5 MB.",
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
                    message: "Resume size must not exceed 5 MB.",
                });
            }
        }
    });

export const confirmPresignedUploadValidator = z
    .object({
        purpose: z.enum(["AVATAR", "BACKGROUNDIMAGE", "RESUME"]),
        key: z
            .string()
            .trim()
            .min(1, "S3 object key is required")
            .max(300, "S3 object key is too long"),
        fileName: z
            .string()
            .trim()
            .min(1)
            .max(150)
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