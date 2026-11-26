export type VisibilityFilter =  'PUBLIC' | 'PRIVATE';

export interface ProjectMemberSummary {
  _id: string;
  name: string;
  avatarUrl?: string | null;
}


export interface DashboardProject {
  _id: string;
  name: string;
  description: string;
  visibility: 'PUBLIC' | 'PRIVATE';
  techStack: string[];
  members?: ProjectMemberSummary[];
  updatedAt?: string;
  ownerId?: string;
}

export interface DashboardTask {
  _id: string;
  title: string;
  projectName?: string;
  meta?: string;
  completed: boolean;
}

export interface DashboardJoinRequest {
  _id: string;
  type: 'incoming_request' | 'project_invite';
  userName?: string;
  userAvatar?: string | null;
  projectName: string;
  timeAgo?: string;
}

export interface DashboardPartnerChat {
  _id: string;
  name: string;
  preview: string;
  time?: string;
  isGroupE2E?: boolean;
  unreadCount?: number;
  avatar?: string | null;
  online?: boolean;
}