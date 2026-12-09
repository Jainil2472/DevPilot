import { discoverProjectList } from "#/services/ProjectDiscovery.services";
import type { ApiError } from "#/types/auth.types";
import type { GetProjectDiscoveryResponse } from "#/types/projectDiscovery.types";
import type { InfiniteData } from "@tanstack/react-query";
import { useInfiniteQuery } from "@tanstack/react-query";
import type { AxiosError } from "axios";

export function useProjectDiscoveryList(limit = 10, search = "") {
  const normalizedSearch = search.trim();

  return useInfiniteQuery<
    GetProjectDiscoveryResponse,
    AxiosError<ApiError>,
    InfiniteData<GetProjectDiscoveryResponse>,
    readonly ["project-discovery", "infinite", number, string],
    number
  >({
    queryKey: ["project-discovery", "infinite", limit, normalizedSearch] as const,
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      discoverProjectList({
        page: pageParam,
        limit,
        ...(normalizedSearch ? { search: normalizedSearch } : {}),
      }),
    getNextPageParam: (lastPage) => {
      const pagination = lastPage?.pagination;
      if (!pagination?.hasNextPage) return undefined;
      return pagination.currentPage + 1;
    },
    staleTime: 8 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}