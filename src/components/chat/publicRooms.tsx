"use client";

import { useChat } from "@/contexts/ChatContext";
import { chatApi, Conversation } from "@/services/chat";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar } from "./avatar";
import { SearchInput } from "./searchInput";

/** Diretório de salas públicas, com quem já participa marcado. */
export const PublicRooms = ({ activeId }: { activeId: number | null }) => {
  const { conversations } = useChat();
  const [search, setSearch] = useState("");
  const [rooms, setRooms] = useState<Conversation[] | null>(null);

  // Recarrega ao entrar/sair/criar sala (a lista "minhas" muda junto).
  const myRoomsKey = conversations
    .filter((c) => c.type === "public")
    .map((c) => c.id)
    .join(",");

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const result = await chatApi.listPublic(search);
        if (!cancelled) setRooms(result);
      } catch {
        if (!cancelled) setRooms([]);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, myRoomsKey]);

  return (
    <div className="flex flex-col gap-2">
      <div className="px-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Buscar salas"
        />
      </div>
      <ul className="flex flex-col gap-0.5 px-2">
        {rooms?.map((room) => (
          <li key={room.id}>
            <Link
              href={`/chat/${room.id}`}
              aria-current={room.id === activeId ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${
                room.id === activeId ? "bg-raised" : "hover:bg-raised/60"
              }`}
            >
              <Avatar name={room.name} type="public" />
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium">{room.name}</span>
                  {room.isMember && (
                    <span className="shrink-0 text-xs text-public">
                      participando
                    </span>
                  )}
                </span>
                <span className="block truncate text-sm text-muted">
                  {room.memberCount}{" "}
                  {room.memberCount === 1 ? "pessoa" : "pessoas"}
                  {room.description ? ` — ${room.description}` : ""}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {rooms?.length === 0 && (
        <p className="px-6 py-8 text-center text-sm text-muted">
          {search
            ? "Nenhuma sala com esse nome. Que tal criar?"
            : "Nenhuma sala ainda. Crie a primeira."}
        </p>
      )}
    </div>
  );
};
