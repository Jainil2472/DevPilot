import type {
  CreateTaskPayload,
  TaskPriority,
  TaskStatus,
  UpdateTaskPayload,
} from "#/schemas/task.schema";

export type ProjectRole = "OWNER" | "ADMIN" | "MEMBER";

export interface PopulatedUser {
  _id: string;
  username: string;
  email: string;
  avatarUrl?: string | null;
}

export interface ProjectMemberOption {
  userId: string;
  username: string;
  email: string;
  role: ProjectRole;
  status: string;
  avatarUrl?: string | null;
}

export interface TaskItem {
  _id: string;
  projectId: string;
  title: string;
  description?: string;
  createdBy: PopulatedUser | string;
  assigneeId?: PopulatedUser | string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface TaskPaginationMeta {
  currentPage: number;
  limit: number;
  totalTasks: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface GetProjectTasksResponse {
  success?: boolean;
  data?: {
    tasks: TaskItem[];
    pagination: TaskPaginationMeta;
  };
  tasks?: TaskItem[];
  pagination?: TaskPaginationMeta;
}

export interface TaskMutationResponse {
  success: boolean;
  message?: string;
  data: TaskItem;
}

export interface DeleteTaskResponse {
  success?: boolean;
  message: string;
}

export interface UpdateTaskVariables {
  taskId: string;
  payload: UpdateTaskPayload;
}

export type CreateTaskVariables = CreateTaskPayload;