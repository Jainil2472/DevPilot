import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import {
  acceptProjectInvitation,
  approveJoinRequest,
  cancelJoinRequest,
  cancelProjectInvitation,
  getIncomingInvitations,
  getProjectJoinRequests,
  getProjectMembersList,
  getSentJoinRequests,
  rejectJoinRequest,
  rejectProjectInvitation,
  sendJoinRequest,
  sendProjectInvitation,
} from "#/services/Membership.services";
import type { NormalizedProjectMember } from "#/services/Membership.services";
import type { ApiError } from "#/types/auth.types";
import type {
  ApproveOrAcceptVariables,
  CancelRequestVariables,
  MembershipActionResponse,
  MembershipQueryParams,
  ProjectJoinRequestItem,
  RejectRequestVariables,
  SendInvitationVariables,
  SendJoinRequestVariables,
} from "#/types/membership.types";

export const membershipKeys = {
  all: ["membership"] as const,
  sentRequests: (query?: MembershipQueryParams) =>
    [...membershipKeys.all, "sent-requests", query ?? {}] as const,
  incomingInvitations: (query?: MembershipQueryParams) =>
    [...membershipKeys.all, "incoming-invitations", query ?? {}] as const,
  projectRequests: (projectId: string, query?: MembershipQueryParams) =>
    [...membershipKeys.all, "project-requests", projectId, query ?? {}] as const,
  projectMembers: (projectId: string) =>
    ["project-members", projectId] as const,
};

const isStaleConflictError = (error: AxiosError<ApiError>) => {
  const status = error.response?.status;
  return status === 404 || status === 409;
};

// =========================================================
// QUERIES
// =========================================================

export function useSentJoinRequests(query: MembershipQueryParams = {}) {
  return useQuery<ProjectJoinRequestItem[], AxiosError<ApiError>>({
    queryKey: membershipKeys.sentRequests(query),
    queryFn: () => getSentJoinRequests(query),
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

export function useIncomingInvitations(query: MembershipQueryParams = {}) {
  return useQuery<ProjectJoinRequestItem[], AxiosError<ApiError>>({
    queryKey: membershipKeys.incomingInvitations(query),
    queryFn: () => getIncomingInvitations(query),
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

export function useProjectJoinRequests(
  projectId: string | undefined,
  query: MembershipQueryParams = {}
) {
  return useQuery<ProjectJoinRequestItem[], AxiosError<ApiError>>({
    queryKey: membershipKeys.projectRequests(projectId ?? "", query),
    queryFn: () => getProjectJoinRequests(projectId!, query),
    enabled: Boolean(projectId),
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

export function useProjectMembersList(projectId: string | undefined) {
  return useQuery<NormalizedProjectMember[], AxiosError<ApiError>>({
    queryKey: membershipKeys.projectMembers(projectId ?? ""),
    queryFn: () => getProjectMembersList(projectId!),
    enabled: Boolean(projectId),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}
// =========================================================
// MUTATIONS
// =========================================================

export function useSendJoinRequest() {
  const queryClient = useQueryClient();

  return useMutation<
    MembershipActionResponse,
    AxiosError<ApiError>,
    SendJoinRequestVariables
  >({
    mutationFn: sendJoinRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...membershipKeys.all, "sent-requests"],
      });
    },
    onError: (err) => {
      if (isStaleConflictError(err)) {
        queryClient.invalidateQueries({
          queryKey: [...membershipKeys.all, "sent-requests"],
        });
      }
    },
  });
}

export function useSendProjectInvitation() {
  const queryClient = useQueryClient();

  return useMutation<
    MembershipActionResponse,
    AxiosError<ApiError>,
    SendInvitationVariables
  >({
    mutationFn: sendProjectInvitation,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [...membershipKeys.all, "project-requests", variables.projectId],
      });
    },
  });
}

export function useCancelJoinRequest() {
  const queryClient = useQueryClient();

  return useMutation<
    MembershipActionResponse,
    AxiosError<ApiError>,
    CancelRequestVariables
  >({
    mutationFn: cancelJoinRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...membershipKeys.all, "sent-requests"],
      });
    },
    onError: (err) => {
      if (isStaleConflictError(err)) {
        queryClient.invalidateQueries({
          queryKey: [...membershipKeys.all, "sent-requests"],
        });
      }
    },
  });
}

export function useCancelProjectInvitation(projectId?: string) {
  const queryClient = useQueryClient();

  return useMutation<
    MembershipActionResponse,
    AxiosError<ApiError>,
    CancelRequestVariables
  >({
    mutationFn: cancelProjectInvitation,
    onSuccess: () => {
      if (projectId) {
        queryClient.invalidateQueries({
          queryKey: [...membershipKeys.all, "project-requests", projectId],
        });
      } else {
        queryClient.invalidateQueries({ queryKey: membershipKeys.all });
      }
    },
  });
}

export function useApproveJoinRequest() {
  const queryClient = useQueryClient();

  return useMutation<
    MembershipActionResponse,
    AxiosError<ApiError>,
    ApproveOrAcceptVariables
  >({
    mutationFn: approveJoinRequest,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [...membershipKeys.all, "project-requests", variables.projectId],
      });
      // Immediately updates TaskModal assignee dropdown + member list
      queryClient.invalidateQueries({
        queryKey: membershipKeys.projectMembers(variables.projectId),
      });
    },
    onError: (err, variables) => {
      if (isStaleConflictError(err)) {
        queryClient.invalidateQueries({
          queryKey: [...membershipKeys.all, "project-requests", variables.projectId],
        });
      }
    },
  });
}

export function useAcceptProjectInvitation() {
  const queryClient = useQueryClient();

  return useMutation<
    MembershipActionResponse,
    AxiosError<ApiError>,
    ApproveOrAcceptVariables
  >({
    mutationFn: acceptProjectInvitation,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: [...membershipKeys.all, "incoming-invitations"],
      });
      queryClient.invalidateQueries({
        queryKey: membershipKeys.projectMembers(variables.projectId),
      });
      // Newly joined project appears immediately on DashboardPage
      queryClient.invalidateQueries({ queryKey: ["user-projects"] });
    },
    onError: (err) => {
      if (isStaleConflictError(err)) {
        queryClient.invalidateQueries({
          queryKey: [...membershipKeys.all, "incoming-invitations"],
        });
      }
    },
  });
}

export function useRejectJoinRequest(projectId?: string) {
  const queryClient = useQueryClient();

  return useMutation<
    MembershipActionResponse,
    AxiosError<ApiError>,
    RejectRequestVariables
  >({
    mutationFn: rejectJoinRequest,
    onSuccess: () => {
      if (projectId) {
        queryClient.invalidateQueries({
          queryKey: [...membershipKeys.all, "project-requests", projectId],
        });
      } else {
        queryClient.invalidateQueries({ queryKey: membershipKeys.all });
      }
    },
  });
}

export function useRejectProjectInvitation() {
  const queryClient = useQueryClient();

  return useMutation<
    MembershipActionResponse,
    AxiosError<ApiError>,
    RejectRequestVariables
  >({
    mutationFn: rejectProjectInvitation,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...membershipKeys.all, "incoming-invitations"],
      });
    },
  });
}