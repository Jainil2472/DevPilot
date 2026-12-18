import api from "#/api/axios";
import type {  CheckUsernameResponse, LoginRequest, LoginResponse, logoutResponse, reSendVerificationRequest, reSendVerificationResponse, SignupRequest, SignupResponse, UserResponse } from "#/types/auth.types";
import { Axios } from "axios";



export const signupUser =async (payload: SignupRequest): Promise<SignupResponse> =>{
    const response = await api.post<SignupResponse>(
        "user/signup", payload
    );
    return response.data;
} 
export const loginUser =async (payload: LoginRequest): Promise<LoginResponse> =>{
    const response = await api.post<LoginResponse>(
        "user/login", payload
    );
    return response.data;
} 

export const checkUsername = async (username:string):Promise<CheckUsernameResponse> => {
    const response = await api.get<CheckUsernameResponse>(
        `user/check-username?username=${username}`
    )
    return response.data;
}

export const logout = async ():Promise<logoutResponse>=>{

    const response = await api.post<logoutResponse>(`user/logout`)
    return response.data;
}

export async function getCurrentUser(): Promise<UserResponse> {
  const { data } = await api.get<UserResponse>("/user/me");
  return data;
}


export const  reSendVerification = async (payload:reSendVerificationRequest): Promise<reSendVerificationResponse> => {
    
    const response = await api.post<reSendVerificationResponse>(
        'user/resend-verification', payload
    );
    return response.data;
}