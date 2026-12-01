import type { z } from "zod";
import type {
  InvitableRole,
  MembershipRequestStatus,
  MembershipRequestType,
  MembershipRole,
  MembershipStatus,
  membershipQuerySchema,
  projectRequestParamsSchema,
  requestIdParamSchema,
  sendInvitationSchema,
  sendJoinRequestSchema,
} from "#/schemas/membership.schema";

// --- Populated Reference Shapes ---
export interface PopulatedMemberUser {
  _id: string;
  username: string;
  email: string;
  avatarUrl?: string | null;
}

export interface PopulatedProjectSummary {
  _id: string;
  name: string;
  description?: string;
  visibility?: "PUBLIC" | "PRIVATE";
  techStack?: string[];
}

// --- Document Interfaces Matching Mongoose Models ---
export interface ProjectMembershipItem {
  _id: string;
  projectId: PopulatedProjectSummary | string;
  userId: PopulatedMemberUser | string;
  role: MembershipRole;
  status: MembershipStatus;
  joinedAt: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectJoinRequestItem {
  _id: string;
  projectId: PopulatedProjectSummary | string;
  userId: PopulatedMemberUser | string;
  initiatedBy: PopulatedMemberUser | string;
  role: InvitableRole;
  type: MembershipRequestType;
  status: MembershipRequestStatus;
  message?: string;
  createdAt?: string;
  updatedAt?: string;
}

// --- Mutation Variable Types ---
export type SendJoinRequestVariables = z.input<typeof sendJoinRequestSchema>;
export type SendInvitationVariables = z.input<typeof sendInvitationSchema>;
export type CancelRequestVariables = z.infer<typeof requestIdParamSchema>;
export type RejectRequestVariables = z.infer<typeof requestIdParamSchema>;
export type ApproveOrAcceptVariables = z.infer<typeof projectRequestParamsSchema>;
export type MembershipQueryParams = z.input<typeof membershipQuerySchema>;

// --- API Response Wrappers ---
export interface MembershipActionResponse {
  success?: boolean;
  message: string;
  data?: ProjectJoinRequestItem | ProjectMembershipItem;
}

export interface MembershipRequestListResponse {
  success?: boolean;
  data?:
    | ProjectJoinRequestItem[]
    | {
        requests?: ProjectJoinRequestItem[];
        invitations?: ProjectJoinRequestItem[];
      };
  requests?: ProjectJoinRequestItem[];
  invitations?: ProjectJoinRequestItem[];
}

export interface ProjectMembersListResponse {
  success?: boolean;
  data?:
    | ProjectMembershipItem[]
    | {
        members?: ProjectMembershipItem[];
      };
  members?: ProjectMembershipItem[];
}