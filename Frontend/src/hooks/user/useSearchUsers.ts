import { useQuery } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { searchUsersByUsername } from "#/services/User.services";
import type { ApiError } from "#/types/auth.types";
import type { SearchedUser } from "#/types/user.types";

export const userKeys = {
  all: ["users"] as const,
  search: (q: string, limit: number) =>
    [...userKeys.all, "search", q, limit] as const,
};

export function useSearchUsers(query: string, limit = 8) {
  const normalized = query.trim().replace(/^@+/, "").toLowerCase();

  return useQuery<SearchedUser[], AxiosError<ApiError>>({
    queryKey: userKeys.search(normalized, limit),
    queryFn: () => searchUsersByUsername({ q: normalized, limit }),
    enabled: normalized.length >= 1,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
  });
}


