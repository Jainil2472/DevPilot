export interface SearchedUser {
  _id: string;
  username: string;
}

export type filePurpose = "AVATAR" | "BACKGROUNDIMAGE" | "RESUME";

export interface SearchUsersResponse {
  success?: boolean;
  message?: string;
  data?: SearchedUser[];
  users?: SearchedUser[];
}

export interface FileMetadata {
  name: string;
  type: string;
  size: number;
}

export interface UploadUsersFileRequest {
  purpose: filePurpose;
  fileName: string;
  mimeType: string;
  fileSize: number;
}

export interface PresignedUploadData {
  uploadUrl: string;
  key: string;
}

export interface PresignedUploadResponse {
  success?: boolean;
  message?: string;
  data?: PresignedUploadData;
  uploadUrl?: string;
  key?: string;
}

export interface ConfirmUploadResponse {
  success?: boolean;
  message?: string;
  data?: Record<string, unknown>;
}

export interface UploadFileVariables {
  file: File;
  purpose: filePurpose;
}

// --- User Profile API Types ---

export interface UserAvatarMeta {
  key: string;
  updatedAt: string;
}

export interface UserProfileData {
  _id: string;
  avatar?: UserAvatarMeta | null;
  avatarUrl?: string | null;
  username: string;
  email: string;
  emailVerificationAt?: string | null;
  isEmailVerified: boolean;
  status: "ACTIVE" | "DISABLED" | string;
  createdAt: string;
  updatedAt: string;
  // Optional profile metadata fields (if returned or added later)
  displayName?: string | null;
  headline?: string | null;
  bio?: string | null;
  techStack?: string[];
  backgroundImageUrl?: string | null;
  resumeUrl?: string | null;
  resumeFileName?: string | null;
  projectsCount?: number;
}

export interface GetUserProfileResponse {
  success: boolean;
  message?: string;
  data: UserProfileData;
}

export interface UpdateUserProfilePayload {
  username?: string;
  displayName?: string;
  headline?: string;
  bio?: string;
  techStack?: string[];
}

export interface UpdateUserProfileResponse {
  success: boolean;
  message?: string;
  data?: Partial<UserProfileData>;
}

export interface DeleteUserProfileResponse {
  success: boolean;
  message?: string;
  data: {
    id: string;
    status: "DISABLED" | string;
  };
}
