"use client";

import { AuthContext } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { ReactNode, useContext, useEffect } from "react";

type AuthShellType = {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer: ReactNode;
};

/** Moldura das telas de entrada; quem já está logado vai direto ao chat. */
export const AuthShell = ({ title, subtitle, children, footer }: AuthShellType) => {
  const router = useRouter();
  const { isAuthenticated } = useContext(AuthContext);

  useEffect(() => {
    if (isAuthenticated) router.replace("/chat");
  }, [isAuthenticated, router]);

  return (
    <main className="min-h-screen px-4 py-12 flex flex-col items-center">
      <p className="text-2xl font-bold tracking-tight mb-10">
        <span className="text-public">#</span>chat
      </p>
      <div className="w-full max-w-md rounded-2xl border border-line bg-panel/60 px-6 py-8 sm:px-8">
        <h1 className="text-xl font-semibold">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
      <p className="mt-6 text-sm text-muted">{footer}</p>
    </main>
  );
};
