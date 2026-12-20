import api from "#/api/axios";
import {
  confirmPresignedUploadSchema,
  getPresignedUploadUrlSchema,
  searchUsersQuerySchema,
  type SearchUsersQuery,
} from "#/schemas/user.schema";
import type {
  ConfirmUploadResponse,
  DeleteUserProfileResponse,
  FileMetadata,
  filePurpose,
  GetUserProfileResponse,
  PresignedUploadData,
  PresignedUploadResponse,
  SearchedUser,
  SearchUsersResponse,
  UpdateUserProfilePayload,
  UpdateUserProfileResponse,
} from "#/types/user.types";
import axios from "axios";

// Updated to match app.use("/userProfile", ...)
const USER_SEARCH_ENDPOINT = "/userProfile/search";
const USER_PROFILE_ENDPOINT = "/userProfile/profile";

// GET /userProfile/search?q=jainil&limit=8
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

// GET /userProfile/profile
export async function getUserProfileService(): Promise<GetUserProfileResponse> {
  const response = await api.get<GetUserProfileResponse>(USER_PROFILE_ENDPOINT);
  return response.data;
}

// PATCH /userProfile/profile
export async function updateUserProfileService(
  payload: UpdateUserProfilePayload
): Promise<UpdateUserProfileResponse> {
  const response = await api.patch<UpdateUserProfileResponse>(
    USER_PROFILE_ENDPOINT,
    payload
  );
  return response.data;
}

// DELETE /userProfile/profile
export async function deleteUserProfileService(): Promise<DeleteUserProfileResponse> {
  const response = await api.delete<DeleteUserProfileResponse>(
    USER_PROFILE_ENDPOINT
  );
  return response.data;
}

// --- S3 Presigned Upload Services ---

export function filedata(file: File): FileMetadata {
  return {
    name: file.name,
    type: file.type,
    size: file.size,
  };
}

export async function uploadFileService(
  meta: FileMetadata,
  purpose: filePurpose
): Promise<PresignedUploadData> {
  const payload = getPresignedUploadUrlSchema.parse({
    purpose,
    fileName: meta.name,
    mimeType: meta.type,
    fileSize: meta.size,
  });

  const response = await api.post<PresignedUploadResponse>(
    "/userProfile/upload",
    payload
  );

  const raw = response.data;
  const uploadUrl = raw?.data?.uploadUrl ?? raw?.uploadUrl;
  const key = raw?.data?.key ?? raw?.key;

  if (!uploadUrl || !key) {
    throw new Error("Invalid presigned upload response from server.");
  }

  return { uploadUrl, key };
}

export async function uploadFileOnS3(url: string, file: File): Promise<void> {
  await axios.put(url, file, {
    headers: {
      "Content-Type": file.type,
    },
  });
}

export async function confirmUploadFileService(
  key: string,
  purpose: filePurpose,
  fileName: string
): Promise<ConfirmUploadResponse> {
  const payload = confirmPresignedUploadSchema.parse({
    purpose,
    key,
    fileName,
  });

  const response = await api.post<ConfirmUploadResponse>(
    "/userProfile/confirmUpload",
    payload
  );
  return response.data;
}
