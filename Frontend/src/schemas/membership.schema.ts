import { z } from "zod";

export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ID format");

// --- Exact Enums from Mongoose Schemas ---
export const MEMBERSHIP_ROLES = ["OWNER", "ADMIN", "MEMBER"] as const;
export type MembershipRole = (typeof MEMBERSHIP_ROLES)[number];

export const MEMBERSHIP_STATUSES = ["ACTIVE", "LEFT", "REMOVED"] as const;
export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];

export const INVITABLE_ROLES = ["ADMIN", "MEMBER"] as const;
export type InvitableRole = (typeof INVITABLE_ROLES)[number];

export const REQUEST_TYPES = ["JOIN_REQUEST", "INVITATION"] as const;
export type MembershipRequestType = (typeof REQUEST_TYPES)[number];

export const REQUEST_STATUSES = [
  "PENDING",
  "ACCEPTED",
  "REJECTED",
  "CANCELLED",
] as const;
export type MembershipRequestStatus = (typeof REQUEST_STATUSES)[number];

// --- Request & Param Validators ---
export const sendJoinRequestSchema = z
  .object({
    projectId: objectIdSchema,
    message: z
      .string()
      .trim()
      .max(500, "Message cannot exceed 500 characters")
      .optional(),
  })
  .strict();

export const sendInvitationSchema = z
  .object({
    projectId: objectIdSchema,
    userId: objectIdSchema,
    role: z.enum(INVITABLE_ROLES).default("MEMBER"),
    message: z
      .string()
      .trim()
      .max(500, "Message cannot exceed 500 characters")
      .optional(),
  })
  .strict();

export const requestIdParamSchema = z
  .object({
    requestId: objectIdSchema,
  })
  .strict();

export const projectIdParamSchema = z
  .object({
    projectId: objectIdSchema,
  })
  .strict();

export const projectRequestParamsSchema = z
  .object({
    projectId: objectIdSchema,
    requestId: objectIdSchema,
  })
  .strict();

export const membershipQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(REQUEST_STATUSES).optional(),
});