"use client";

import { TOKEN_COOKIE, getToken, http } from "@/config/http";
import axios from "axios";
import {
  ConfirmSignUpType,
  SignInType,
  SignUpType,
  User,
  confirmSignUpRequest,
  meRequest,
  signInRequest,
  signUpRequest,
} from "@/services/auth";
import { useRouter } from "next/navigation";
import { destroyCookie, setCookie } from "nookies";
import { toast } from "react-toastify";
import {
  ReactNode,
  createContext,
  useCallback,
  useEffect,
  useState,
} from "react";

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  signIn: (data: SignInType) => Promise<void>;
  signUp: (data: SignUpType) => Promise<void>;
  confirmSignUp: (data: ConfirmSignUpType) => Promise<void>;
  signOut: () => void;
};

export const AuthContext = createContext({} as AuthContextType);

export const SESSION_EXPIRED = "Sua sessão expirou. Entre novamente.";

const saveToken = (token: string) =>
  setCookie(undefined, TOKEN_COOKIE, token, {
    maxAge: 60 * 60 * 24 * 7, // igual à validade do JWT
    path: "/",
    sameSite: "lax",
  });

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  async function signIn(data: SignInType) {
    const { user, token } = await signInRequest(data);
    saveToken(token);
    setUser(user);
  }

  async function signUp(data: SignUpType) {
    await signUpRequest(data);
  }

  async function confirmSignUp(data: ConfirmSignUpType) {
    await confirmSignUpRequest(data);
  }

  const signOut = useCallback(() => {
    destroyCookie(undefined, TOKEN_COOKIE, { path: "/" });
    setUser(null);
    router.replace("/sign-in");
  }, [router]);

  // Token vencido ou revogado no meio do uso: avisa uma vez e volta ao login.
  useEffect(() => {
    const id = http.interceptors.response.use(undefined, (error) => {
      const url = String(error?.config?.url ?? "");
      if (
        axios.isAxiosError(error) &&
        error.response?.status === 401 &&
        !url.startsWith("/auth/") &&
        getToken()
      ) {
        toast(SESSION_EXPIRED, { type: "info", toastId: SESSION_EXPIRED });
        signOut();
      }
      return Promise.reject(error);
    });
    return () => http.interceptors.response.eject(id);
  }, [signOut]);

  useEffect(() => {
    async function restoreSession() {
      if (!getToken()) {
        setLoading(false);
        return;
      }

      try {
        const { user, token } = await meRequest();
        saveToken(token);
        setUser(user);
      } catch {
        destroyCookie(undefined, TOKEN_COOKIE, { path: "/" });
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        signIn,
        signUp,
        confirmSignUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
