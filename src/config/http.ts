import axios, { AxiosError } from "axios";
import { parseCookies } from "nookies";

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
  message: Array<string> | string;
  statusCode: number;
};

export type HttpError = AxiosError<MyErrorResponse>;

/** Mensagens de erro da API em lista, com um texto padrão. */
export const errorMessages = (error: unknown): string[] => {
  if (axios.isAxiosError(error)) {
    const message = (error as HttpError).response?.data?.message;
    if (Array.isArray(message) && message.length) return message;
    if (typeof message === "string") return [message];
    if (!error.response)
      return ["Sem conexão com o servidor. Tente de novo em instantes."];
  }
  return ["Algo deu errado. Tente de novo."];
};
