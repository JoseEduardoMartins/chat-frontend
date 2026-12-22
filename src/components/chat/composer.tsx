"use client";

import { errorMessages } from "@/config/http";
import { KeyboardEvent, useEffect, useRef, useState } from "react";
import { IoSend } from "react-icons/io5";
import { toast } from "react-toastify";

type ComposerType = {
  placeholder: string;
  onSend: (content: string) => Promise<void>;
  onTyping: (isTyping: boolean) => void;
};

const TYPING_PING_MS = 3000;
const TYPING_IDLE_MS = 4000;

export const Composer = ({ placeholder, onSend, onTyping }: ComposerType) => {
  const [value, setValue] = useState("");
  const [sending, setSending] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const lastPing = useRef(0);
  const idleTimer = useRef<ReturnType<typeof setTimeout>>();

  // Cresce com o texto até ~6 linhas.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  // Com mouse/teclado, já abre pronto para digitar (no celular não, para não
  // abrir o teclado por cima da conversa).
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) ref.current?.focus();
    return () => clearTimeout(idleTimer.current);
  }, []);

  const stopTyping = () => {
    clearTimeout(idleTimer.current);
    if (lastPing.current) onTyping(false);
    lastPing.current = 0;
  };

  const change = (next: string) => {
    setValue(next);
    if (!next.trim()) return stopTyping();

    const now = Date.now();
    if (now - lastPing.current > TYPING_PING_MS) {
      lastPing.current = now;
      onTyping(true);
    }
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(stopTyping, TYPING_IDLE_MS);
  };

  const submit = async () => {
    const content = value.trim();
    if (!content || sending) return;
    setSending(true);
    stopTyping();
    try {
      await onSend(content);
      setValue("");
    } catch (error) {
      errorMessages(error).forEach((m) => toast(m, { type: "error" }));
    } finally {
      setSending(false);
      ref.current?.focus();
    }
  };

  const keyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="flex items-end gap-2 rounded-2xl border border-line bg-panel px-3 py-2 focus-within:border-private"
    >
      <textarea
        ref={ref}
        rows={1}
        value={value}
        onChange={(e) => change(e.target.value)}
        onKeyDown={keyDown}
        maxLength={4000}
        placeholder={placeholder}
        aria-label={placeholder}
        className="max-h-40 flex-1 resize-none bg-transparent py-1.5 leading-6 outline-none focus-visible:outline-none placeholder:text-muted/70"
      />
      <button
        type="submit"
        disabled={!value.trim() || sending}
        aria-label="Enviar mensagem"
        className="mb-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-private-deep text-fg transition-colors hover:bg-private disabled:bg-transparent disabled:text-muted"
      >
        <IoSend className="size-4" />
      </button>
    </form>
  );
};
