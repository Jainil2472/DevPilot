export interface DeveloperProfile {
  _id: string;
  username: string;
  displayName: string;
  headline: string;
  bio: string;
  avatarUrl?: string | null;
  coverImageUrl?: string | null;
  bannerGradient?: string;
  techStack: string[];
  projectsCount: number;
  resumeUrl?: string | null;
  resumeFileName?: string | null;
}