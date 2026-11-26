import type {
  createProjectSchema,
  paginationQuerySchema,
  updateProjectSchema,
} from "#/schemas/project.schema";
import type z from "zod";

export type createProjectRequest = z.infer<typeof createProjectSchema>;
export type updateProjectRequest = z.infer<typeof updateProjectSchema>;

export interface createProjectResponse {
  success: boolean;
  data: Record<string, unknown>;
}

export interface updateProjectResponse {
  success: boolean;
  data: Record<string, unknown>;
}

export interface deleteProjectResponse {
  success: boolean;
  data?: Record<string, unknown>;
}

export interface updateProjectVariables {
  projectId: string;
  payload: updateProjectRequest;
}

export interface getUserProjectListResponse{
 success: boolean;
  data: {
    projects: ProjectItem[];
    pagination: PaginationMeta;
  };
}

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export interface ProjectItem {
  _id: string;
  name: string;
  description: string;
  visibility: "PUBLIC" | "PRIVATE";
  techStack: string[];
  createdAt?: string;
}

export interface PaginationMeta {
  currentPage: number;
  limit: number;
  totalProject: number;
  totalPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}


export interface getUserProjectResponse{
  sucess: boolean;
  data: Record<string, unknown>;
}