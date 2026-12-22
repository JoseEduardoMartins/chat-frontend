"use client";

import { Message } from "@/services/chat";
import { formatDayDivider, formatTime, isSameDay } from "@/utils/date-utils";
import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { MessageBubble } from "./messageBubble";

type MessageListType = {
  messages: Message[] | undefined;
  hasMore: boolean;
  meId: number;
  showNames: boolean;
  onLoadOlder: () => Promise<void>;
  onEdit: (message: Message, content: string) => Promise<void>;
  onDelete: (message: Message) => Promise<void>;
  emptyText: string;
};

const GROUP_WINDOW_MS = 5 * 60 * 1000;

/** Mesma pessoa, mesmo dia e até 5 min depois: a bolha entra no mesmo bloco. */
const continues = (prev: Message | undefined, current: Message) =>
  !!prev &&
  prev.sender.id === current.sender.id &&
  isSameDay(prev.createdAt, current.createdAt) &&
  +new Date(current.createdAt) - +new Date(prev.createdAt) < GROUP_WINDOW_MS;

export const MessageList = ({
  messages,
  hasMore,
  meId,
  showNames,
  onLoadOlder,
  onEdit,
  onDelete,
  emptyText,
}: MessageListType) => {
  const scroller = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const restoreFrom = useRef<number | null>(null);
  const [loadingOlder, setLoadingOlder] = useState(false);

  const lastId = messages?.[messages.length - 1]?.id;
  const firstId = messages?.[0]?.id;

  // Mensagem nova: desce se a pessoa já estava no fim (ou se foi ela que mandou).
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const last = messages?.[messages.length - 1];
    if (stickToBottom.current || last?.sender.id === meId)
      el.scrollTop = el.scrollHeight;
  }, [lastId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Carregou mensagens antigas: mantém o que estava na tela no mesmo lugar.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el || restoreFrom.current === null) return;
    el.scrollTop = el.scrollHeight - restoreFrom.current;
    restoreFrom.current = null;
  }, [firstId]);

  const loadOlder = async () => {
    const el = scroller.current;
    if (!el || loadingOlder) return;
    setLoadingOlder(true);
    restoreFrom.current = el.scrollHeight - el.scrollTop;
    await onLoadOlder();
    setLoadingOlder(false);
  };

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    if (el.scrollTop < 60 && hasMore && !loadingOlder) loadOlder();
  };

  return (
    <div
      ref={scroller}
      onScroll={onScroll}
      className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-8"
      role="log"
      aria-live="polite"
      aria-relevant="additions"
    >
      <div className="mx-auto flex max-w-3xl flex-col">
        {hasMore && (
          <button
            type="button"
            onClick={loadOlder}
            disabled={loadingOlder}
            className="mx-auto mb-4 rounded-full px-3 py-1 text-sm text-muted hover:bg-raised hover:text-fg"
          >
            {loadingOlder ? "Carregando…" : "Ver mensagens anteriores"}
          </button>
        )}

        {messages === undefined && (
          <p className="py-16 text-center text-sm text-muted">Carregando mensagens…</p>
        )}
        {messages?.length === 0 && (
          <p className="py-16 text-center text-sm text-muted">{emptyText}</p>
        )}

        {messages?.map((message, index) => {
          const prev = messages[index - 1];
          const newDay = !prev || !isSameDay(prev.createdAt, message.createdAt);
          const grouped = !newDay && continues(prev, message);
          const mine = message.sender.id === meId;

          return (
            <Fragment key={message.id}>
              {newDay && (
                <div className="my-4 flex items-center gap-3 text-xs text-muted first:mt-0">
                  <span className="h-px flex-1 bg-line" />
                  <span className="first-letter:uppercase">
                    {formatDayDivider(message.createdAt)}
                  </span>
                  <span className="h-px flex-1 bg-line" />
                </div>
              )}
              <MessageBubble
                message={message}
                mine={mine}
                grouped={grouped}
                showName={showNames && !mine && !grouped}
                time={formatTime(message.createdAt)}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            </Fragment>
          );
        })}
      </div>
    </div>
  );
};
