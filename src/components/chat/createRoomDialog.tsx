"use client";

import { errorMessages } from "@/config/http";
import { useChat } from "@/contexts/ChatContext";
import { FormEvent, useState } from "react";
import { Dialog } from "./dialog";

export const CreateRoomDialog = ({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) => {
  const { createRoom } = useChat();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const close = () => {
    setName("");
    setDescription("");
    setError(null);
    onClose();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError("O nome precisa ter pelo menos 2 letras.");
      return;
    }
    setSaving(true);
    try {
      await createRoom({ name: name.trim(), description: description.trim() });
      close();
    } catch (err) {
      setError(errorMessages(err)[0]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={close} title="Criar sala pública">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <p className="text-sm text-muted">
          Qualquer pessoa do chat vai encontrar a sala e poder entrar.
        </p>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-muted">Nome</span>
          <span className="flex items-center gap-2 rounded-xl border border-line bg-ink/60 px-3 py-2.5 focus-within:border-public">
            <span className="font-bold text-public" aria-hidden>
              #
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              autoFocus
              placeholder="futebol"
              className="w-full bg-transparent outline-none focus-visible:outline-none placeholder:text-muted/60"
            />
          </span>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-muted">Sobre o que é (opcional)</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={280}
            rows={2}
            placeholder="Resenha dos jogos da rodada"
            className="resize-none rounded-xl border border-line bg-ink/60 px-3 py-2.5 outline-none focus:border-public placeholder:text-muted/60"
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-public px-4 py-2.5 font-semibold text-ink hover:bg-public/90 disabled:opacity-50"
        >
          {saving ? "Criando…" : "Criar sala"}
        </button>
      </form>
    </Dialog>
  );
};
