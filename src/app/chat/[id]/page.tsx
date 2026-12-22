"use client";

import { ConversationView, EmptyPane } from "@/components/chat/conversationView";
import { useParams } from "next/navigation";

export default function ConversationPage() {
  const { id } = useParams<{ id: string }>();
  const conversationId = Number(id);

  if (!Number.isInteger(conversationId) || conversationId <= 0)
    return (
      <EmptyPane>
        <p className="font-medium">Conversa não encontrada.</p>
      </EmptyPane>
    );

  return <ConversationView id={conversationId} />;
}
