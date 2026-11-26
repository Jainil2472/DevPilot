import { checkUsername } from '#/services/Auth.services';
import type { ApiError, CheckUsernameResponse } from '#/types/auth.types';
import { useQuery } from '@tanstack/react-query';
import type { AxiosError } from 'axios';

export const useCheckUsername = (username: string) => {
  const normalized = username.trim().replace(/^@/, '');

  return useQuery<CheckUsernameResponse, AxiosError<ApiError>>({
    queryKey: ['check-username', normalized],
    queryFn: () => checkUsername(normalized),
    enabled: normalized.length >= 2, // Matches your min(2) Zod rule
    retry: false,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
  });
};