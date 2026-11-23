import { loginUser } from "#/services/Auth.services";
import type { ApiError, LoginRequest, LoginResponse } from "#/types/auth.types";
import { useMutation } from "@tanstack/react-query";
import type { AxiosError } from "axios";

export const useLogin = () => {
    return useMutation<
        LoginResponse,
        AxiosError<ApiError>,
        LoginRequest
        >({
            mutationFn: loginUser,
        });
};