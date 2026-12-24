"use client";

import { useChat } from "@/contexts/ChatContext";
import { chatApi, ConversationDetail } from "@/services/chat";
import axios from "axios";
import Link from "next/link";
import { useEffect, useState } from "react";
import { IoArrowBack } from "react-icons/io5";
import { Avatar } from "./avatar";
import { Composer } from "./composer";
import { ConfirmDialog } from "./confirmDialog";
import { MembersDialog } from "./membersDialog";
import { MessageList } from "./messageList";

const typingText = (names: string[]) => {
  if (names.length === 1) return `${names[0]} está digitando`;
  if (names.length === 2) return `${names[0]} e ${names[1]} estão digitando`;
  return "Várias pessoas estão digitando";
};

export const ConversationView = ({ id }: { id: number }) => {
  const chat = useChat();
  const {
    me,
    conversations,
    messages,
    online,
    typing,
    connected,
    setActive,
    loadMessages,
    markRead,
    watch,
  } = chat;

  const [detail, setDetail] = useState<ConversationDetail | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [joining, setJoining] = useState(false);
  const [dialog, setDialog] = useState<"members" | "leave" | null>(null);

  // O item da lista é atualizado ao vivo; o detalhe completa o que falta.
  const listed = conversations.find((c) => c.id === id);
  const conversation = listed ?? detail;
  const isMember = Boolean(listed?.isMember);
  const page = messages[id];

  useEffect(() => {
    setActive(id);
    setDetail(null);
    setNotFound(false);
    loadMessages(id);
    chatApi
      .detail(id)
      .then(setDetail)
      .catch((error) => {
        if (axios.isAxiosError(error) && error.response?.status === 404)
          setNotFound(true);
      });
    return () => setActive(null);
  }, [id, setActive, loadMessages]);

  // Abriu a conversa ou chegou mensagem com ela na tela: marca como lida.
  useEffect(() => {
    if (isMember && listed?.unreadCount) markRead(id);
  }, [id, isMember, listed?.unreadCount, markRead]);

  // Sala pública sem participar: acompanha ao vivo como espectador.
  const isPublicPreview = conversation?.type === "public" && !isMember;
  useEffect(() => {
    if (isPublicPreview && connected) return watch(id);
  }, [id, isPublicPreview, connected, watch]);

  if (notFound)
    return (
      <EmptyPane>
        <p className="font-medium">Conversa não encontrada.</p>
        <p className="mt-1 text-sm text-muted">
          Ela pode ter sido removida, ou você não participa dela.
        </p>
      </EmptyPane>
    );

  if (!conversation)
    return (
      <EmptyPane>
        <p className="text-sm text-muted">Carregando…</p>
      </EmptyPane>
    );

  const isPublic = conversation.type === "public";
  const other = conversation.otherUser;
  const typingNames = Object.entries(typing[id] ?? {})
    .filter(([userId]) => Number(userId) !== me.id)
    .map(([, t]) => t.name.split(" ")[0]);

  const join = async () => {
    setJoining(true);
    await chat.joinRoom(id);
    setJoining(false);
  };

  // Busca de novo ao abrir: entradas e saídas mudam a lista a qualquer hora.
  const openMembers = () => {
    setDialog("members");
    chatApi
      .detail(id)
      .then(setDetail)
      .catch(() => undefined);
  };

  const people = `${conversation.memberCount} ${
    conversation.memberCount === 1 ? "pessoa" : "pessoas"
  }`;
  const presence = other && online[other.id] ? "online" : "offline";

  return (
    <section className="flex h-full min-w-0 flex-col">
      <header className="flex items-center gap-3 border-b border-line px-3 py-3 sm:px-5">
        <Link
          href="/chat"
          className="rounded-lg p-2 text-muted hover:bg-raised hover:text-fg md:hidden"
          aria-label="Voltar para as conversas"
        >
          <IoArrowBack className="size-5" />
        </Link>
        <Avatar
          name={conversation.name}
          type={conversation.type}
          online={Boolean(other && online[other.id])}
        />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-semibold">{conversation.name}</h1>
          {isPublic ? (
            <p className="truncate text-sm text-muted">
              <button
                type="button"
                onClick={openMembers}
                className="font-medium text-public hover:underline underline-offset-2"
              >
                {people}
              </button>
              {conversation.description && ` — ${conversation.description}`}
            </p>
          ) : (
            <p
              className={`truncate text-sm ${presence === "online" ? "text-private" : "text-muted"}`}
            >
              {presence}
            </p>
          )}
        </div>
        {isPublic && isMember && (
          <button
            type="button"
            onClick={() => setDialog("leave")}
            className="shrink-0 rounded-lg px-3 py-1.5 text-sm text-muted hover:bg-raised hover:text-fg"
          >
            Sair da sala
          </button>
        )}
      </header>

      <MessageList
        key={id}
        messages={page?.items}
        hasMore={Boolean(page?.hasMore)}
        meId={me.id}
        showNames={isPublic}
        onLoadOlder={() => chat.loadOlder(id)}
        onEdit={chat.editMessage}
        onDelete={chat.deleteMessage}
        emptyText={
          isPublic
            ? "Ninguém falou nada ainda. Puxe o assunto."
            : `Comece a conversa com ${conversation.name.split(" ")[0]}.`
        }
      />

      <footer className="px-3 pb-3 sm:px-8 sm:pb-5">
        <div className="mx-auto max-w-3xl">
          <p className="h-5 px-2 text-xs text-private" aria-live="polite">
            {typingNames.length > 0 && (
              <>
                {typingText(typingNames)}
                <span className="ml-0.5 inline-flex gap-0.5" aria-hidden>
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="animate-blink"
                      style={{ animationDelay: `${i * 0.2}s` }}
                    >
                      .
                    </span>
                  ))}
                </span>
              </>
            )}
          </p>
          {isPublicPreview ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-public/30 bg-public-soft/50 px-4 py-4 text-center sm:flex-row sm:text-left">
              <p className="flex-1 text-sm">
                Você está vendo esta sala sem participar. Entre para mandar
                mensagens.
              </p>
              <button
                type="button"
                onClick={join}
                disabled={joining}
                className="shrink-0 rounded-xl bg-public px-4 py-2 font-semibold text-ink hover:bg-public/90 disabled:opacity-50"
              >
                {joining ? "Entrando…" : "Entrar na sala"}
              </button>
            </div>
          ) : (
            <Composer
              key={id}
              placeholder={
                isPublic
                  ? `Mensagem em #${conversation.name}`
                  : `Mensagem para ${conversation.name.split(" ")[0]}`
              }
              onSend={(content) => chat.send(id, content)}
              onTyping={(isTyping) => chat.setTyping(id, isTyping)}
            />
          )}
        </div>
      </footer>

      {isPublic && (
        <>
          <MembersDialog
            open={dialog === "members"}
            onClose={() => setDialog(null)}
            detail={detail}
          />
          <ConfirmDialog
            open={dialog === "leave"}
            title={`Sair de #${conversation.name}?`}
            description="Você para de receber as mensagens da sala. Dá para voltar quando quiser pelo diretório de salas."
            confirmLabel="Sair da sala"
            onConfirm={() => chat.leaveRoom(id)}
            onClose={() => setDialog(null)}
          />
        </>
      )}
    </section>
  );
};

export const EmptyPane = ({ children }: { children: React.ReactNode }) => (
  <section className="grid h-full place-items-center px-6 text-center">
    <div>{children}</div>
  </section>
);
