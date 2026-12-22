import { EmptyPane } from "@/components/chat/conversationView";

export default function Chat() {
  return (
    <EmptyPane>
      <p className="text-4xl font-bold">
        <span className="text-public">#</span>
        <span className="text-private">@</span>
      </p>
      <p className="mt-4 font-medium">Escolha uma conversa</p>
      <p className="mt-1 max-w-xs text-sm text-muted">
        Salas públicas ficam abertas para todo mundo. Conversas privadas são só
        entre você e a outra pessoa.
      </p>
    </EmptyPane>
  );
}
