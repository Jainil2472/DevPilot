import { getCurrentUser } from "#/services/Auth.services"
import {  useQuery } from "@tanstack/react-query"


export const useCurrentUser =() =>{
    return useQuery({
        queryKey: ["current-user"],
        queryFn:getCurrentUser,
        retry: false,
        staleTime: 5*60*1000,
        refetchOnWindowFocus: false,
    })
}