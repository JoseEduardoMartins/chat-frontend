"use client";

import { useChat } from "@/contexts/ChatContext";
import { User } from "@/services/auth";
import { chatApi } from "@/services/chat";
import { useEffect, useState } from "react";
import { Avatar } from "./avatar";
import { Dialog } from "./dialog";
import { SearchInput } from "./searchInput";

export const NewDirectDialog = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) => {
  const { openDirect, online } = useChat();
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<User[] | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const result = await chatApi.searchUsers(search);
        if (!cancelled) setUsers(result);
      } catch {
        if (!cancelled) setUsers([]);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, open]);

  const choose = async (user: User) => {
    await openDirect(user.id);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} title="Nova conversa privada">
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Buscar por nome ou e-mail"
        autoFocus
      />
      <ul className="mt-3 max-h-80 overflow-y-auto -mx-2">
        {users?.map((user) => (
          <li key={user.id}>
            <button
              type="button"
              onClick={() => choose(user)}
              className="w-full flex items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-raised"
            >
              <Avatar name={user.name} online={online[user.id]} size="sm" />
              <span className="min-w-0">
                <span className="block truncate font-medium">{user.name}</span>
                <span className="block truncate text-sm text-muted">
                  {user.email}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {users?.length === 0 && (
        <p className="py-6 text-center text-sm text-muted">
          {search
            ? "Ninguém encontrado com esse nome ou e-mail."
            : "Ainda não há outras pessoas cadastradas."}
        </p>
      )}
    </Dialog>
  );
};
