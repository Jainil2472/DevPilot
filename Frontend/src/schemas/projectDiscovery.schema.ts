import z from "zod";
import { PROJECT_VISIBILITY } from "./project.schema";


export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Project name is required')
    .max(100, 'Project name cannot exceed 100 characters'),
  description: z
    .string()
    .trim()
    .min(1, 'Description is required')
    .max(2000, 'Description cannot exceed 2000 characters'),
  visibility: z.enum(PROJECT_VISIBILITY),
  techStack: z
    .array(z.string().trim().min(1).max(50, 'Tag cannot exceed 50 characters'))
    .max(20, 'You can add up to 20 tech stack tags'),
});



export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  search: z.coerce.string().optional(),
});

export type DiscoverProjectQuerySchema = z.input<typeof paginationQuerySchema>