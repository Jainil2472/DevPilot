import { reSendVerification } from "#/services/Auth.services";
import type { ApiError, reSendVerificationRequest, reSendVerificationResponse } from "#/types/auth.types";
import { useMutation } from "@tanstack/react-query";
import type { AxiosError } from "axios";



export const useResendVerification = () => {
    return useMutation<
        reSendVerificationResponse,
        AxiosError<ApiError>,
        reSendVerificationRequest
        >({
            mutationFn: reSendVerification,
        });
};