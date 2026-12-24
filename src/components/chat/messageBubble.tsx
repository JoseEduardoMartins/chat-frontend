"use client";

import { Message } from "@/services/chat";
import { Fragment, KeyboardEvent, useState } from "react";
import { ConfirmDialog } from "./confirmDialog";

type MessageBubbleType = {
  message: Message;
  mine: boolean;
  grouped: boolean;
  showName: boolean;
  time: string;
  onEdit: (message: Message, content: string) => Promise<void>;
  onDelete: (message: Message) => Promise<void>;
};

export const MessageBubble = ({
  message,
  mine,
  grouped,
  showName,
  time,
  onEdit,
  onDelete,
}: MessageBubbleType) => {
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [draft, setDraft] = useState(message.content ?? "");
  const deleted = Boolean(message.deletedAt);

  const save = async () => {
    const content = draft.trim();
    if (content && content !== message.content) await onEdit(message, content);
    setEditing(false);
  };

  const editKeys = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      save();
    }
    if (event.key === "Escape") {
      setDraft(message.content ?? "");
      setEditing(false);
    }
  };

  return (
    <div
      className={`group flex flex-col ${mine ? "items-end" : "items-start"} ${
        grouped ? "mt-0.5" : "mt-3"
      }`}
    >
      {showName && (
        <span className="mb-1 ml-3 text-xs font-semibold text-muted">
          {message.sender.name}
        </span>
      )}

      <div
        className={`flex max-w-[85%] items-center gap-2 sm:max-w-[70%] ${mine ? "flex-row-reverse" : ""}`}
      >
        <div
          className={`min-w-0 rounded-2xl px-3.5 py-2 ${
            deleted
              ? "border border-dashed border-line text-muted italic"
              : mine
                ? "bg-private-deep"
                : "bg-raised"
          } ${mine ? "rounded-br-md" : "rounded-bl-md"}`}
        >
          {editing ? (
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={editKeys}
              onBlur={save}
              autoFocus
              maxLength={4000}
              rows={Math.min(6, draft.split("\n").length)}
              aria-label="Editar mensagem"
              className="w-64 max-w-full resize-none bg-transparent outline-none"
            />
          ) : (
            <p className="whitespace-pre-wrap break-words leading-6">
              {deleted ? (
                "Mensagem apagada"
              ) : (
                <Linkified text={message.content ?? ""} />
              )}
            </p>
          )}
          <p
            className={`mt-0.5 text-right text-[11px] leading-4 ${mine && !deleted ? "text-fg/60" : "text-muted"}`}
          >
            {editing ? (
              "Enter salva, Esc cancela"
            ) : (
              <>
                {message.editedAt && !deleted && "editada "}
                <time dateTime={message.createdAt}>{time}</time>
              </>
            )}
          </p>
        </div>

        {mine && !deleted && !editing && (
          <span className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-md px-1.5 py-0.5 text-xs text-muted hover:bg-raised hover:text-fg"
            >
              Editar
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="rounded-md px-1.5 py-0.5 text-xs text-muted hover:bg-raised hover:text-danger"
            >
              Apagar
            </button>
          </span>
        )}
      </div>

      {confirmingDelete && (
        <ConfirmDialog
          open={confirmingDelete}
          title="Apagar mensagem?"
          description="Ela some para todos da conversa e fica só o aviso de mensagem apagada."
          confirmLabel="Apagar"
          onConfirm={() => onDelete(message)}
          onClose={() => setConfirmingDelete(false)}
        />
      )}
    </div>
  );
};

const URL_PATTERN = /(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g;

/** Transforma http(s)://… em link, abrindo em outra aba. */
const Linkified = ({ text }: { text: string }) => (
  <>
    {text.split(URL_PATTERN).map((part, index) =>
      index % 2 === 1 ? (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="underline underline-offset-2 break-all hover:text-public"
        >
          {part}
        </a>
      ) : (
        <Fragment key={index}>{part}</Fragment>
      ),
    )}
  </>
);
