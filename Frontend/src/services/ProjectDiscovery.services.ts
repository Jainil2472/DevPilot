import api from "#/api/axios"
import { paginationQuerySchema, type DiscoverProjectQuerySchema } from "#/schemas/projectDiscovery.schema";
import type { GetProjectDiscoveryResponse } from "#/types/projectDiscovery.types";



export async function discoverProjectList(query:Partial<DiscoverProjectQuerySchema> ={}):Promise<GetProjectDiscoveryResponse>{

    const queryParams = paginationQuerySchema.parse(query);

    const response = await api.get(
        `projects/public`,{params:queryParams}
    )
    return response.data;
}