import api from "#/api/axios";
import {
  searchUsersQuerySchema,
  type SearchUsersQuery,
} from "#/schemas/user.schema";
import type { SearchedUser, SearchUsersResponse } from "#/types/user.types";

const USER_SEARCH_ENDPOINT = "/user/search";

export async function searchUsersByUsername(
  query: SearchUsersQuery
): Promise<SearchedUser[]> {
  const parsed = searchUsersQuerySchema.parse(query);

  const response = await api.get<SearchUsersResponse>(USER_SEARCH_ENDPOINT, {
    params: {
      q: parsed.q,
      limit: parsed.limit,
    },
  });

  const raw = response.data;
  if (Array.isArray(raw?.data)) return raw.data;
  if (Array.isArray(raw?.users)) return raw.users;
  return [];
}