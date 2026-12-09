export interface SearchedUser {
  _id: string;
  username: string;
}

export interface SearchUsersResponse {
  success?: boolean;
  message?: string;
  data?: SearchedUser[];
  users?: SearchedUser[];
}