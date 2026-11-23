import { signupUser } from "#/services/Auth.services";
import type { ApiError, SignupRequest, SignupResponse } from "#/types/auth.types";
import { useMutation } from "@tanstack/react-query";
import   {AxiosError} from "axios";


export const useSignup = () => {
    return useMutation<
        SignupResponse,
        AxiosError<ApiError>,
        SignupRequest
        >({
            mutationFn: signupUser,
        });
};