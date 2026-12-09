export interface DiscoveryProjectOwner {
  _id: string;
  username: string;
  email: string;
  avatarUrl?: string | null;
}

export interface DiscoveryProjectItem {
  _id: string;
  name: string;
  description: string;
  ownerId: DiscoveryProjectOwner | string;
  visibility: "PUBLIC" | "PRIVATE";
  status?: string;
  techStack: string[];
  deletedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface DiscoveryPaginationMeta {
  currentPage: number;
  limit: number;
  totalProjects: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface GetProjectDiscoveryResponse {
  success?: boolean;
  projects?: DiscoveryProjectItem[];
  pagination?: DiscoveryPaginationMeta;
}