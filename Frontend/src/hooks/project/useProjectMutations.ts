import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import {
  createProject,
  deleteProject,
  updateProject,
} from "#/services/Project.services";
import type {
  createProjectRequest,
  createProjectResponse,
  deleteProjectResponse,
  updateProjectResponse,
  updateProjectVariables,
} from "#/types/project.types";
import type { ApiError } from "#/types/auth.types";

const USER_PROJECTS_INFINITE_KEY = ["user-projects", "infinite"] as const;

export const useCreateProject = () => {
  const queryClient = useQueryClient();

  return useMutation<
    createProjectResponse,
    AxiosError<ApiError>,
    createProjectRequest
  >({
    mutationFn: createProject,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: USER_PROJECTS_INFINITE_KEY,
      });
    },
  });
};

export const useUpdateProject = () => {
  const queryClient = useQueryClient();

  return useMutation<
    updateProjectResponse,
    AxiosError<ApiError>,
    updateProjectVariables
  >({
    mutationFn: updateProject,
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: USER_PROJECTS_INFINITE_KEY }),
        queryClient.invalidateQueries({ queryKey: ["projects"] }),
        queryClient.invalidateQueries({
          queryKey: ["project", variables.projectId],
        }),
      ]);
    },
  });
};

export const useDeleteProject = () => {
  const queryClient = useQueryClient();

  return useMutation<deleteProjectResponse, AxiosError<ApiError>, string>({
    mutationFn: deleteProject,
    onSuccess: async (_data, projectId) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: USER_PROJECTS_INFINITE_KEY }),
        queryClient.invalidateQueries({ queryKey: ["projects"] }),
      ]);
      queryClient.removeQueries({ queryKey: ["project", projectId] });
    },
  });
};