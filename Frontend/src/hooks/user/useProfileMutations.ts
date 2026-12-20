import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import type { AxiosError } from "axios";
import {
  deleteUserProfileService,
  getUserProfileService,
  updateUserProfileService,
} from "#/services/User.services";
import type { ApiError } from "#/types/auth.types";
import type {
  DeleteUserProfileResponse,
  GetUserProfileResponse,
  UpdateUserProfilePayload,
  UpdateUserProfileResponse,
} from "#/types/user.types";

export const userProfileKeys = {
  profile: ["userProfile"] as const,
};

// GET /userProfile/profile — fetches current user & fresh signed avatarUrl
export function useUserProfile() {
  return useQuery<GetUserProfileResponse, AxiosError<ApiError>>({
    queryKey: userProfileKeys.profile,
    queryFn: getUserProfileService,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

// PATCH /userProfile/profile — updates safe account/profile fields
export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation<
    UpdateUserProfileResponse,
    AxiosError<ApiError>,
    UpdateUserProfilePayload
  >({
    mutationFn: updateUserProfileService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userProfileKeys.profile });
      queryClient.invalidateQueries({ queryKey: ["current-user"] });
    },
  });
}

// DELETE /userProfile/profile — soft-disables account, cleans up avatar, logs out
export function useDeleteAccount() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation<DeleteUserProfileResponse, AxiosError<ApiError>>({
    mutationFn: deleteUserProfileService,
    onSuccess: () => {
      queryClient.cancelQueries({ queryKey: ["current-user"] });
      queryClient.setQueryData(["current-user"], null);
      queryClient.clear();
      navigate("/auth", { replace: true });
    },
  });
}
