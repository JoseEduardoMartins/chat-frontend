import axios, { AxiosError } from "axios";
import { parseCookies } from "nookies";
import { toast } from "react-toastify";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3005";

export const TOKEN_COOKIE = "chat.token";

export const getToken = () => parseCookies()[TOKEN_COOKIE];

export const http = axios.create({ baseURL: API_URL });

// Lê o cookie a cada requisição: o token muda no login e na renovação.
http.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.token = token;
  return config;
});

type MyErrorResponse = {
  error: string;
  code?: string;
  message: Array<string> | string;
  statusCode: number;
};

export type HttpError = AxiosError<MyErrorResponse>;

/** Mensagens de erro da API em lista, com um texto padrão. */
export const errorMessages = (error: unknown): string[] => {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 429)
      return ["Muitas tentativas seguidas. Espere alguns minutos e tente de novo."];
    const message = (error as HttpError).response?.data?.message;
    if (Array.isArray(message) && message.length) return message;
    if (typeof message === "string") return [message];
    if (!error.response)
      return ["Sem conexão com o servidor. Tente de novo em instantes."];
  }
  return ["Algo deu errado. Tente de novo."];
};

/** Código de erro de negócio enviado pela API (ex.: EMAIL_NOT_VERIFIED). */
export const errorCode = (error: unknown) =>
  axios.isAxiosError(error)
    ? (error as HttpError).response?.data?.code
    : undefined;

export const toastErrors = (error: unknown) =>
  errorMessages(error).forEach((message) => toast(message, { type: "error" }));
