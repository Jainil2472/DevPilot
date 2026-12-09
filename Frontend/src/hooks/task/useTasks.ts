import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import {
  createProjectTask,
  deleteProjectTask,
  getMyProjectTasks,
  getProjectMembers,
  getProjectTasks,
  updateProjectTask,
} from "#/services/Task.services";
import type { TaskQueryParams } from "#/schemas/task.schema";
import type { ApiError } from "#/types/auth.types";
import type {
  CreateTaskVariables,
  DeleteTaskResponse,
  GetProjectTasksResponse,
  ProjectMemberOption,
  TaskMutationResponse,
  UpdateTaskVariables,
} from "#/types/task.types";
import {
  getProjectMembersList,
  type NormalizedProjectMember,
} from "#/services/Membership.services";

export type TaskScope = "all" | "mine";

export const taskKeys = {
  all: ["project-tasks"] as const,
  project: (projectId: string) => [...taskKeys.all, projectId] as const,
  list: (projectId: string, query: TaskQueryParams) =>
    [...taskKeys.project(projectId), query] as const,
  members: (projectId: string) => ["project-members", projectId] as const,
};

export function useProjectTasks(
  projectId: string | undefined,
  query: TaskQueryParams
) {
  return useQuery<GetProjectTasksResponse, AxiosError<ApiError>>({
    queryKey: taskKeys.list(projectId ?? "", query),
    queryFn: () => getProjectTasks(projectId!, query),
    enabled: Boolean(projectId),
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

export function useProjectMembers(projectId: string | undefined) {
  return useQuery<NormalizedProjectMember[], AxiosError<ApiError>>({
    queryKey: taskKeys.members(projectId ?? ""),
    queryFn: () => getProjectMembersList(projectId!),
    select: (members) => members.filter((m) => m.status === "ACTIVE"),
    enabled: Boolean(projectId),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

export function useCreateTask(projectId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation<
    TaskMutationResponse,
    AxiosError<ApiError>,
    CreateTaskVariables
  >({
    mutationFn: (payload) => createProjectTask(projectId!, payload),
    onSuccess: () => {
      if (projectId) {
        // Invalidates both "all" and "mine" task views for this project
        queryClient.invalidateQueries({ queryKey: taskKeys.project(projectId) });
      }
    },
  });
}

export function useUpdateTask(projectId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation<
    TaskMutationResponse,
    AxiosError<ApiError>,
    UpdateTaskVariables
  >({
    mutationFn: (variables) => updateProjectTask(projectId!, variables),
    onSuccess: () => {
      if (projectId) {
        queryClient.invalidateQueries({ queryKey: taskKeys.project(projectId) });
      }
    },
  });
}

export function useDeleteTask(projectId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation<DeleteTaskResponse, AxiosError<ApiError>, string>({
    mutationFn: (taskId) => deleteProjectTask(projectId!, taskId),
    onSuccess: () => {
      if (projectId) {
        queryClient.invalidateQueries({ queryKey: taskKeys.project(projectId) });
      }
    },
  });
}