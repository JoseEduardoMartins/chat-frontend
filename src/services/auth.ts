import { http } from "../config/http";

export type User = {
  id: number;
  name: string;
  email: string;
};

export type SignInType = {
  email: string;
  password: string;
};

type SessionResponse = {
  token: string;
  user: User;
};

export const signInRequest = async (
  body: SignInType
): Promise<SessionResponse> => {
  const { data } = await http.post(`/auth/sign-in`, body);
  return data;
};

export type SignUpType = {
  name: string;
  phone: string;
  email: string;
  password: string;
};

export const signUpRequest = async (
  body: SignUpType
): Promise<{ id: number }> => {
  const { data } = await http.post(`/auth/sign-up`, body);
  return data;
};

export type ConfirmSignUpType = {
  email: string;
  securityCode: string;
};

export const confirmSignUpRequest = async (
  body: ConfirmSignUpType
): Promise<void> => {
  await http.post(`/auth/confirm-sign-up`, body);
};

export const meRequest = async (): Promise<SessionResponse> => {
  const { data } = await http.get(`/auth/me`);
  return data;
};

export const resendCodeRequest = async (email: string): Promise<void> => {
  await http.post(`/auth/resend-code`, { email });
};

export const forgotPasswordRequest = async (email: string): Promise<void> => {
  await http.post(`/auth/forgot-password`, { email });
};

export type ResetPasswordType = {
  email: string;
  securityCode: string;
  password: string;
};

export const resetPasswordRequest = async (
  body: ResetPasswordType
): Promise<void> => {
  await http.post(`/auth/reset-password`, body);
};
