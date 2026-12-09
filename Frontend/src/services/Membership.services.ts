import api from "#/api/axios";
import {
  membershipQuerySchema,
  projectIdParamSchema,
  projectRequestParamsSchema,
  requestIdParamSchema,
  sendInvitationSchema,
  sendJoinRequestSchema,
} from "#/schemas/membership.schema";
import type {
  ApproveOrAcceptVariables,
  CancelRequestVariables,
  MembershipActionResponse,
  MembershipQueryParams,
  MembershipRequestListResponse,
  ProjectJoinRequestItem,
  ProjectMembershipItem,
  ProjectMembersListResponse,
  RejectRequestVariables,
  SendInvitationVariables,
  SendJoinRequestVariables,
} from "#/types/membership.types";

// Update these prefixes to match your Express app.use() mount paths
const REQUEST_BASE = "/project";
const MEMBERSHIP_BASE = "/project";

export interface NormalizedProjectMember {
  _id: string;        // Membership document ID (fallback: userId)
  userId: string;     // Always the user's 24-char ObjectId string
  username: string;   // Always a string
  email: string;
  role: "OWNER" | "ADMIN" | "MEMBER";
  status: "ACTIVE" | "LEFT" | "REMOVED";
  avatarUrl: string | null;
  joinedAt?: string;
}
// Helper to unwrap array payloads safely across Express response wrappers

function unwrapRequestArray(raw: any): ProjectJoinRequestItem[] {
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.data)) return raw.data;
  if (Array.isArray(raw?.data?.invitations)) return raw.data.invitations;
  if (Array.isArray(raw?.data?.incomingInvitations)) return raw.data.incomingInvitations;
  if (Array.isArray(raw?.data?.requests)) return raw.data.requests;
  if (Array.isArray(raw?.data?.joinRequests)) return raw.data.joinRequests;
  if (Array.isArray(raw?.data?.sentRequests)) return raw.data.sentRequests;
  if (Array.isArray(raw?.invitations)) return raw.invitations;
  if (Array.isArray(raw?.incomingInvitations)) return raw.incomingInvitations;
  if (Array.isArray(raw?.requests)) return raw.requests;
  if (Array.isArray(raw?.joinRequests)) return raw.joinRequests;
  if (Array.isArray(raw?.sentRequests)) return raw.sentRequests;
  return [];
}

function unwrapMemberArray(raw: ProjectMembersListResponse): ProjectMembershipItem[] {
  if (Array.isArray(raw?.data)) return raw.data;
  if (Array.isArray(raw?.data?.members)) return raw.data.members;
  if (Array.isArray(raw?.members)) return raw.members;
  return [];
}

// =========================================================
// 1. CREATE REQUESTS & INVITATIONS
// =========================================================

// POST /:projectId/request
export async function sendJoinRequest(
  variables: SendJoinRequestVariables
): Promise<MembershipActionResponse> {
  const { projectId, message } = sendJoinRequestSchema.parse(variables);
  const body = message ? { message } : {};

  const response = await api.post<MembershipActionResponse>(
    `${REQUEST_BASE}/${projectId}/request`,
    body
  );
  return response.data;
}

// POST /:projectId/invite/:userId
export async function sendProjectInvitation(
  variables: SendInvitationVariables
): Promise<MembershipActionResponse> {
  const { projectId, userId, role, message } =
    sendInvitationSchema.parse(variables);
  const body = { role, ...(message ? { message } : {}) };

  const response = await api.post<MembershipActionResponse>(
    `${REQUEST_BASE}/${projectId}/invite/${userId}`,
    body
  );
  return response.data;
}

// =========================================================
// 2. CANCEL REQUESTS & INVITATIONS
// =========================================================

// PATCH /request/:requestId
export async function cancelJoinRequest(
  variables: CancelRequestVariables
): Promise<MembershipActionResponse> {
  const { requestId } = requestIdParamSchema.parse(variables);
  const response = await api.patch<MembershipActionResponse>(
    `${REQUEST_BASE}/request/${requestId}`
  );
  return response.data;
}

// PATCH /invite/:requestId
export async function cancelProjectInvitation(
  variables: CancelRequestVariables
): Promise<MembershipActionResponse> {
  const { requestId } = requestIdParamSchema.parse(variables);
  const response = await api.patch<MembershipActionResponse>(
    `${REQUEST_BASE}/invite/${requestId}`
  );
  return response.data;
}

// =========================================================
// 3. APPROVE / ACCEPT / REJECT
// =========================================================

// PATCH /:projectId/request/:requestId/approve
export async function approveJoinRequest(
  variables: ApproveOrAcceptVariables
): Promise<MembershipActionResponse> {
  const { projectId, requestId } = projectRequestParamsSchema.parse(variables);
  const response = await api.patch<MembershipActionResponse>(
    `${MEMBERSHIP_BASE}/${projectId}/request/${requestId}/approve`
  );
  return response.data;
}

// PATCH /:projectId/invitations/:requestId/accept
export async function acceptProjectInvitation(
  variables: ApproveOrAcceptVariables
): Promise<MembershipActionResponse> {
  const { projectId, requestId } = projectRequestParamsSchema.parse(variables);
  const response = await api.patch<MembershipActionResponse>(
    `${MEMBERSHIP_BASE}/${projectId}/invitations/${requestId}/accept`
  );
  return response.data;
}

// PATCH /request/:requestId/reject
export async function rejectJoinRequest(
  variables: RejectRequestVariables
): Promise<MembershipActionResponse> {
  const { requestId } = requestIdParamSchema.parse(variables);
  const response = await api.patch<MembershipActionResponse>(
    `${MEMBERSHIP_BASE}/request/${requestId}/reject`
  );
  return response.data;
}

// PATCH /invitations/:requestId/reject
export async function rejectProjectInvitation(
  variables: RejectRequestVariables
): Promise<MembershipActionResponse> {
  const { requestId } = requestIdParamSchema.parse(variables);
  const response = await api.patch<MembershipActionResponse>(
    `${MEMBERSHIP_BASE}/invitations/${requestId}/reject`
  );
  return response.data;
}

// =========================================================
// 4. READ / LIST ENDPOINTS
// =========================================================

// GET /requests/sent
export async function getSentJoinRequests(
  query: MembershipQueryParams = {}
): Promise<ProjectJoinRequestItem[]> {
  const parsedQuery = membershipQuerySchema.parse(query);
  const response = await api.get<MembershipRequestListResponse>(
    `${REQUEST_BASE}/requests/sent`,
    { params: parsedQuery }
  );
  return unwrapRequestArray(response.data);
}

// GET /invitations/incoming
export async function getIncomingInvitations(
  query: MembershipQueryParams = {}
): Promise<ProjectJoinRequestItem[]> {
  const parsedQuery = membershipQuerySchema.parse(query);
  const response = await api.get<MembershipRequestListResponse>(
    `${REQUEST_BASE}/invitations/incoming`,
    { params: parsedQuery }
  );
  return unwrapRequestArray(response.data);
}

// GET /:projectId/requests
export async function getProjectJoinRequests(
  projectId: string,
  query: MembershipQueryParams = {}
): Promise<ProjectJoinRequestItem[]> {
  const { projectId: validProjectId } = projectIdParamSchema.parse({ projectId });
  const parsedQuery = membershipQuerySchema.parse(query);
  const response = await api.get<MembershipRequestListResponse>(
    `${REQUEST_BASE}/${validProjectId}/requests`,
    { params: parsedQuery }
  );
  return unwrapRequestArray(response.data);
}


// GET /:projectId/members
export async function getProjectMembersList(
  projectId: string
): Promise<NormalizedProjectMember[]> {
  const { projectId: validProjectId } = projectIdParamSchema.parse({ projectId });
  const response = await api.get<ProjectMembersListResponse>(
    `${MEMBERSHIP_BASE}/${validProjectId}/members`
  );

  const rawList = unwrapMemberArray(response.data);

  return rawList
    .map((raw: any): NormalizedProjectMember | null => {
      const userObj =
        typeof raw?.userId === "object" && raw.userId !== null
          ? raw.userId
          : typeof raw?.user === "object" && raw.user !== null
          ? raw.user
          : null;

      // Always extract the USER id first, never the membership doc _id
      const userId = String(
        (typeof raw?.userId === "string" ? raw.userId : userObj?._id) ??
          (typeof raw?.user === "string" ? raw.user : "") ??
          ""
      );

      if (!userId) return null;

      return {
        _id: String(raw?._id ?? userId),
        userId,
        username: String(
          userObj?.username ?? raw?.username ?? userObj?.name ?? "member"
        ),
        email: String(userObj?.email ?? raw?.email ?? ""),
        role: String(raw?.role ?? "MEMBER").toUpperCase() as
          | "OWNER"
          | "ADMIN"
          | "MEMBER",
        status: String(raw?.status ?? "ACTIVE").toUpperCase() as
          | "ACTIVE"
          | "LEFT"
          | "REMOVED",
        avatarUrl: userObj?.avatarUrl ?? raw?.avatarUrl ?? null,
        joinedAt: raw?.joinedAt,
      };
    })
    .filter((m): m is NormalizedProjectMember => m !== null);
}