import { getUserProject, getUserProjectList } from "#/services/Project.services";
import type { ApiError } from "#/types/auth.types";
import type { getUserProjectListResponse, getUserProjectResponse, ProjectItem } from "#/types/project.types";
import { useInfiniteQuery, useQuery, type InfiniteData } from "@tanstack/react-query";
import type { AxiosError } from "axios";

export function useGetUserProjectList(limit = 4) {
  return useInfiniteQuery<
    getUserProjectListResponse,
    AxiosError<ApiError>,
    InfiniteData<getUserProjectListResponse>,
    readonly ["user-projects", "infinite", number],
    number
  >({
    queryKey: ["user-projects", "infinite", limit] as const,
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getUserProjectList({ page: pageParam, limit }),
    getNextPageParam: (lastPage: any) => {
      const pagination = lastPage?.data?.pagination ?? lastPage?.pagination;
      if (!pagination?.hasNextPage) return undefined;
      return pagination.currentPage + 1;
    },
    staleTime: 5 * 60 * 1000, // Stays "fresh" for 5 minutes
    refetchOnWindowFocus: false,
  });
}


export const useGetProject = (projectId: string) => {

  return useQuery<
  getUserProjectResponse,
  AxiosError<ApiError>,
  getUserProjectResponse,
  readonly ["project", string]
  >({
    queryKey: ["project",projectId] as const,
    queryFn: () => getUserProject(projectId),
    enabled: Boolean(projectId),
  })
  
}