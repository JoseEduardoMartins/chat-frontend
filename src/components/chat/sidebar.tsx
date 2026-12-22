"use client";

import { useChat } from "@/contexts/ChatContext";
import { AuthContext } from "@/contexts/AuthContext";
import { useContext, useMemo, useState } from "react";
import { IoAdd, IoLogOutOutline } from "react-icons/io5";
import { Avatar } from "./avatar";
import { ConversationItem } from "./conversationItem";
import { CreateRoomDialog } from "./createRoomDialog";
import { NewDirectDialog } from "./newDirectDialog";
import { PublicRooms } from "./publicRooms";
import { SearchInput } from "./searchInput";

type Tab = "mine" | "rooms";

export const Sidebar = ({ activeId }: { activeId: number | null }) => {
  const { me, conversations, loaded, online, typing, connected } = useChat();
  const { signOut } = useContext(AuthContext);
  const [tab, setTab] = useState<Tab>("mine");
  const [filter, setFilter] = useState("");
  const [dialog, setDialog] = useState<"direct" | "room" | null>(null);

  const visible = useMemo(() => {
    const term = filter.trim().toLowerCase();
    return term
      ? conversations.filter((c) => c.name.toLowerCase().includes(term))
      : conversations;
  }, [conversations, filter]);

  const unreadTotal = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <aside className="flex h-full flex-col bg-panel">
      <header className="flex items-center gap-3 px-4 pt-4 pb-3">
        <Avatar name={me.name} size="sm" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{me.name}</span>
          <span className="block text-xs text-muted">
            {connected ? "conectado" : "reconectando…"}
          </span>
        </span>
        <button
          type="button"
          onClick={signOut}
          className="rounded-lg p-2 text-muted hover:bg-raised hover:text-fg"
          aria-label="Sair da conta"
          title="Sair da conta"
        >
          <IoLogOutOutline className="size-5" />
        </button>
      </header>

      <div role="tablist" className="mx-4 mb-3 grid grid-cols-2 rounded-xl bg-ink/60 p-1 text-sm">
        {(
          [
            ["mine", "Conversas"],
            ["rooms", "Salas públicas"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
              tab === key ? "bg-raised text-fg" : "text-muted hover:text-fg"
            }`}
          >
            {label}
            {key === "mine" && unreadTotal > 0 && (
              <span className="ml-1.5 text-private">{unreadTotal}</span>
            )}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pb-2">
        {tab === "mine" ? (
          <>
            {conversations.length > 0 && (
              <div className="px-3 pb-2">
                <SearchInput
                  value={filter}
                  onChange={setFilter}
                  placeholder="Filtrar conversas"
                />
              </div>
            )}
            <ul className="flex flex-col gap-0.5 px-2">
              {visible.map((c) => (
                <li key={c.id}>
                  <ConversationItem
                    conversation={c}
                    active={c.id === activeId}
                    online={Boolean(c.otherUser && online[c.otherUser.id])}
                    meId={me.id}
                    typingNames={Object.values(typing[c.id] ?? {}).map((t) => t.name)}
                  />
                </li>
              ))}
            </ul>
            {loaded && conversations.length === 0 && (
              <div className="px-6 py-10 text-center text-sm text-muted">
                <p>Você ainda não está em nenhuma conversa.</p>
                <p className="mt-2">
                  Chame alguém no privado ou{" "}
                  <button
                    type="button"
                    onClick={() => setTab("rooms")}
                    className="font-semibold text-public hover:underline"
                  >
                    entre em uma sala pública
                  </button>
                  .
                </p>
              </div>
            )}
          </>
        ) : (
          <PublicRooms activeId={activeId} />
        )}
      </div>

      <div className="border-t border-line p-3">
        {tab === "mine" ? (
          <button
            type="button"
            onClick={() => setDialog("direct")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-private-deep px-4 py-2.5 font-semibold hover:bg-private-deep/80"
          >
            <IoAdd className="size-5" aria-hidden /> Nova conversa privada
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setDialog("room")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-public px-4 py-2.5 font-semibold text-ink hover:bg-public/90"
          >
            <IoAdd className="size-5" aria-hidden /> Criar sala pública
          </button>
        )}
      </div>

      <NewDirectDialog open={dialog === "direct"} onClose={() => setDialog(null)} />
      <CreateRoomDialog open={dialog === "room"} onClose={() => setDialog(null)} />
    </aside>
  );
};
