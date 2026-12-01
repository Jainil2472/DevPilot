import api from "#/api/axios";
import {
  createTaskSchema,
  objectIdSchema,
  taskQuerySchema,
  updateTaskSchema,
  type TaskQueryParams,
} from "#/schemas/task.schema";
import type {
  CreateTaskVariables,
  DeleteTaskResponse,
  GetProjectTasksResponse,
  ProjectMemberOption,
  ProjectRole,
  TaskMutationResponse,
  UpdateTaskVariables,
} from "#/types/task.types";

// Adjust prefixes if your Express app mounts these routers differently
const TASK_BASE = "/project";
const MEMBER_BASE = "/project";

// 1. GET All Project Tasks (Paginated + Filtered)
export async function getProjectTasks(
  projectId: string,
  query: TaskQueryParams = {}
): Promise<GetProjectTasksResponse> {
  const validProjectId = objectIdSchema.parse(projectId);
  const parsedQuery = taskQuerySchema.parse(query);

  const response = await api.get<GetProjectTasksResponse>(
    `${TASK_BASE}/${validProjectId}/tasks`,
    { params: parsedQuery }
  );
  return response.data;
}

// 2. GET My Assigned Tasks in Project (Paginated + Filtered)
export async function getMyProjectTasks(
  projectId: string,
  query: TaskQueryParams = {}
): Promise<GetProjectTasksResponse> {
  const validProjectId = objectIdSchema.parse(projectId);
  const parsedQuery = taskQuerySchema.parse(query);

  const response = await api.get<GetProjectTasksResponse>(
    `${TASK_BASE}/${validProjectId}/tasks/me`,
    { params: parsedQuery }
  );
  return response.data;
}

// 3. POST Create Task
export async function createProjectTask(
  projectId: string,
  payload: CreateTaskVariables
): Promise<TaskMutationResponse> {
  const validProjectId = objectIdSchema.parse(projectId);
  const parsedPayload = createTaskSchema.parse(payload);

  const response = await api.post<TaskMutationResponse>(
    `${TASK_BASE}/${validProjectId}/tasks`,
    parsedPayload
  );
  return response.data;
}

// 4. PATCH Update Task
export async function updateProjectTask(
  projectId: string,
  { taskId, payload }: UpdateTaskVariables
): Promise<TaskMutationResponse> {
  const validProjectId = objectIdSchema.parse(projectId);
  const validTaskId = objectIdSchema.parse(taskId);
  const parsedPayload = updateTaskSchema.parse(payload);

  const response = await api.patch<TaskMutationResponse>(
    `${TASK_BASE}/${validProjectId}/tasks/${validTaskId}`,
    parsedPayload
  );
  return response.data;
}

// 5. DELETE Task
export async function deleteProjectTask(
  projectId: string,
  taskId: string
): Promise<DeleteTaskResponse> {
  const validProjectId = objectIdSchema.parse(projectId);
  const validTaskId = objectIdSchema.parse(taskId);

  const response = await api.delete<DeleteTaskResponse>(
    `${TASK_BASE}/${validProjectId}/tasks/${validTaskId}`
  );
  return response.data;
}

// 6. GET Active Project Members (for Assignee dropdown + RBAC checks)
export async function getProjectMembers(
  projectId: string
): Promise<ProjectMemberOption[]> {
  const validProjectId = objectIdSchema.parse(projectId);
  const response = await api.get<any>(`${MEMBER_BASE}/${validProjectId}/members`);
  const raw = response.data;

  // Safely unwrap common Express response structures
  const rawList: any[] = Array.isArray(raw?.data?.members)
    ? raw.data.members
    : Array.isArray(raw?.data)
    ? raw.data
    : Array.isArray(raw?.members)
    ? raw.members
    : [];

  return rawList
    .map((item): ProjectMemberOption | null => {
      // Supports populated `userId: { _id, username, email }` or `user: { ... }` or flat docs
      const userObj =
        typeof item?.userId === "object" && item.userId !== null
          ? item.userId
          : typeof item?.user === "object" && item.user !== null
          ? item.user
          : item;

      const userId = userObj?._id ?? (typeof item?.userId === "string" ? item.userId : "");
      if (!userId) return null;

      return {
        userId: String(userId),
        username: userObj?.username ?? userObj?.name ?? "member",
        email: userObj?.email ?? "",
        role: (item?.role ?? "MEMBER") as ProjectRole,
        status: item?.status ?? "ACTIVE",
        avatarUrl: userObj?.avatarUrl ?? null,
      };
    })
    .filter(
      (m): m is ProjectMemberOption => m !== null && m.status === "ACTIVE"
    );
}