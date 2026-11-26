import api from "#/api/axios";
import { paginationQuerySchema } from "#/schemas/project.schema";
import type {
  createProjectRequest,
  createProjectResponse,
  deleteProjectResponse,
  getUserProjectListResponse,
  getUserProjectResponse,
  PaginationQuery,
  ProjectItem,
  updateProjectResponse,
  updateProjectVariables,
} from "#/types/project.types";

export async function createProject(
  payload: createProjectRequest
): Promise<createProjectResponse> {
  const response = await api.post<createProjectResponse>("/project", payload);
  return response.data;
}

export async function updateProject({
  projectId,
  payload,
}: updateProjectVariables): Promise<updateProjectResponse> {
  const response = await api.patch<updateProjectResponse>(
    `/project/${projectId}`,
    payload
  );
  return response.data;
}

export async function deleteProject(
  projectId: string
): Promise<deleteProjectResponse> {
  const response = await api.delete<deleteProjectResponse>(
    `/project/${projectId}`
  );
  return response.data;
}

export async function getUserProjectList(query: Partial<PaginationQuery> = {}): Promise<getUserProjectListResponse>{
  const parsedQuery = paginationQuerySchema.parse(query);
  const response = await api.get<getUserProjectListResponse>(`project/`,
    {
      params:{
        page : parsedQuery.page,
        limit : parsedQuery.limit,
      }
    }
  )
  return response.data;
}

export async function getUserProject(projectId: string): Promise<getUserProjectResponse>{
  const response = await api.get<getUserProjectResponse>(`project/${projectId}`);
  return response.data;
}