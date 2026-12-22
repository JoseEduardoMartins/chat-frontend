"use client";

import { Sidebar } from "@/components/chat/sidebar";
import { AuthContext } from "@/contexts/AuthContext";
import { ChatProvider } from "@/contexts/ChatContext";
import { useParams, useRouter } from "next/navigation";
import { ReactNode, useContext, useEffect } from "react";

export default function ChatLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, loading } = useContext(AuthContext);
  const params = useParams<{ id?: string }>();
  const activeId = params.id ? Number(params.id) : null;

  useEffect(() => {
    if (!loading && !user) router.replace("/sign-in");
  }, [loading, user, router]);

  if (!user)
    return (
      <main className="grid h-screen place-items-center text-sm text-muted">
        Carregando…
      </main>
    );

  return (
    <ChatProvider me={user}>
      {/* No celular, um painel por vez: a lista, ou a conversa aberta. */}
      <main className="flex h-[100dvh] overflow-hidden">
        <div
          className={`h-full w-full shrink-0 border-r border-line md:w-[340px] lg:w-[380px] ${
            activeId ? "hidden md:block" : "block"
          }`}
        >
          <Sidebar activeId={activeId} />
        </div>
        <div className={`h-full min-w-0 flex-1 ${activeId ? "block" : "hidden md:block"}`}>
          {children}
        </div>
      </main>
    </ChatProvider>
  );
}
