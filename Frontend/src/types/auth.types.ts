import type { loginSchema, ResendVerificationSchema, signupSchema } from "#/schemas/auth.schema";
import z from "zod";


export type SignupRequest = z.infer<typeof signupSchema>




export interface SignupResponse{
    success: boolean;
    message: string;
}

export type LoginRequest=z.infer<typeof loginSchema>

export interface LoginResponse{
    success: boolean;
    message: string;
    data: object;
}

export interface ApiError{
    message: string;
}


export interface CheckUsernameResponse{
    success: boolean;
    data: object;
}
export interface logoutResponse{
    success: boolean;
    message: string;
}

export interface UserResponse{
    success: boolean;
    data: Record<string,unknown>;
}

export type reSendVerificationRequest = z.infer<typeof ResendVerificationSchema>

export interface reSendVerificationResponse{
    success: boolean;
    data: object;
}
