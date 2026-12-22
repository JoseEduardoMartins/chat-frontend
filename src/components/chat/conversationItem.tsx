import { Conversation } from "@/services/chat";
import { formatListDate } from "@/utils/date-utils";
import Link from "next/link";
import { Avatar } from "./avatar";

type ConversationItemType = {
  conversation: Conversation;
  active: boolean;
  online: boolean;
  meId: number;
  typingNames: string[];
};

const preview = (c: Conversation, meId: number) => {
  const last = c.lastMessage;
  if (!last) return c.type === "public" ? c.description || "Sala nova" : "Diga oi";
  if (last.deletedAt) return "Mensagem apagada";
  const author =
    last.sender.id === meId
      ? "Você: "
      : c.type === "public"
        ? `${last.sender.name.split(" ")[0]}: `
        : "";
  return author + last.content;
};

export const ConversationItem = ({
  conversation: c,
  active,
  online,
  meId,
  typingNames,
}: ConversationItemType) => {
  const unread = c.unreadCount > 0;

  return (
    <Link
      href={`/chat/${c.id}`}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
        active ? "bg-raised" : "hover:bg-raised/60"
      }`}
    >
      <Avatar name={c.name} type={c.type} online={online} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className={`truncate ${unread ? "font-semibold" : "font-medium"}`}>
            {c.name}
          </span>
          {c.lastMessageAt && (
            <span className={`shrink-0 text-xs ${unread ? "text-private" : "text-muted"}`}>
              {formatListDate(c.lastMessageAt)}
            </span>
          )}
        </span>
        <span className="flex items-center justify-between gap-2">
          {typingNames.length ? (
            <span className="truncate text-sm text-private">digitando…</span>
          ) : (
            <span className={`truncate text-sm ${unread ? "text-fg" : "text-muted"}`}>
              {preview(c, meId)}
            </span>
          )}
          {unread && (
            <span
              className="shrink-0 min-w-5 h-5 px-1.5 grid place-items-center rounded-full bg-private text-xs font-bold text-ink"
              aria-label={`${c.unreadCount} não lidas`}
            >
              {c.unreadCount > 99 ? "99+" : c.unreadCount}
            </span>
          )}
        </span>
      </span>
    </Link>
  );
};
