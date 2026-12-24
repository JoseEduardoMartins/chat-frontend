"use client";

import { useChat } from "@/contexts/ChatContext";
import { ConversationDetail } from "@/services/chat";
import { Avatar } from "./avatar";
import { Dialog } from "./dialog";

type MembersDialogType = {
  open: boolean;
  onClose: () => void;
  detail: ConversationDetail | null;
};

/** Quem está na sala; online primeiro. Tocar em alguém abre o privado. */
export const MembersDialog = ({ open, onClose, detail }: MembersDialogType) => {
  const { me, online: others, openDirect } = useChat();
  // A presença só lista os outros; quem está com a tela aberta está online.
  const online: Record<number, boolean> = { ...others, [me.id]: true };
  const members = [...(detail?.members ?? [])].sort(
    (a, b) => Number(Boolean(online[b.id])) - Number(Boolean(online[a.id])),
  );
  const onlineCount = members.filter((m) => online[m.id]).length;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Participantes de #${detail?.name ?? ""}`}
    >
      <p className="text-sm text-muted">
        {members.length} {members.length === 1 ? "pessoa" : "pessoas"},{" "}
        {onlineCount} online agora.
      </p>
      <ul className="-mx-2 mt-3 max-h-96 overflow-y-auto">
        {members.map((member) => {
          const isMe = member.id === me.id;
          const content = (
            <>
              <Avatar name={member.name} online={online[member.id]} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">
                  {member.name}
                  {isMe && (
                    <span className="font-normal text-muted"> (você)</span>
                  )}
                </span>
                <span className="block truncate text-sm text-muted">
                  {member.role === "owner"
                    ? "Criou a sala"
                    : online[member.id]
                      ? "Online"
                      : "Offline"}
                </span>
              </span>
            </>
          );

          return (
            <li key={member.id}>
              {isMe ? (
                <div className="flex items-center gap-3 px-2 py-2">
                  {content}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openDirect(member.id);
                  }}
                  title={`Conversar no privado com ${member.name}`}
                  className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-raised"
                >
                  {content}
                  <span className="shrink-0 text-xs text-private">
                    Mensagem
                  </span>
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {detail && detail.members.length < detail.memberCount && (
        <p className="mt-2 text-xs text-muted">
          Mostrando as primeiras {detail.members.length} pessoas.
        </p>
      )}
    </Dialog>
  );
};
