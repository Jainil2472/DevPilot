import { getCurrentUser, logout } from "#/services/Auth.services"
import {  useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router-dom"


export const useCurrentUser =() =>{
    return useQuery({
        queryKey: ["current-user"],
        queryFn:getCurrentUser,
        retry: false,
        staleTime: 5*60*1000,
        refetchOnWindowFocus: false,
    })
}


export const useLogout = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
        queryClient.cancelQueries({ queryKey: ["current-user"] });
        queryClient.setQueryData(["current-user"], null);
        queryClient.clear();
        navigate("/auth", { replace: true });
    },
    onError: () => {
      queryClient.cancelQueries({ queryKey: ["current-user"] });
      queryClient.setQueryData(["current-user"], null);
      queryClient.clear();
      navigate("/auth", { replace: true });
    },
  });
};