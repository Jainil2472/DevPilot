import { z } from "zod";

export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ID format");

export const TASK_STATUS = ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"] as const;
export type TaskStatus = (typeof TASK_STATUS)[number];

export const TASK_PRIORITY = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;
export type TaskPriority = (typeof TASK_PRIORITY)[number];

export const createTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Task title is required")
      .max(150, "Task title cannot exceed 150 characters"),
    description: z
      .string()
      .trim()
      .max(2000, "Description cannot exceed 2000 characters")
      .optional(),
    assigneeId: objectIdSchema.optional(),
    status: z.enum(TASK_STATUS).default("TODO"),
    priority: z.enum(TASK_PRIORITY).default("MEDIUM"),
    dueDate: z.string().optional(),
  })
  .strict();

export const updateTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Task title is required")
      .max(150, "Task title cannot exceed 150 characters"),
    description: z
      .string()
      .trim()
      .max(2000, "Description cannot exceed 2000 characters"),
    assigneeId: objectIdSchema.nullable(),
    status: z.enum(TASK_STATUS),
    priority: z.enum(TASK_PRIORITY),
    dueDate: z.string().nullable(),
  })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Make at least one change before saving",
  });

export const taskQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(TASK_STATUS).optional(),
  priority: z.enum(TASK_PRIORITY).optional(),
});

export type CreateTaskPayload = z.infer<typeof createTaskSchema>;
export type UpdateTaskPayload = z.infer<typeof updateTaskSchema>;
export type TaskQueryParams = z.input<typeof taskQuerySchema>;