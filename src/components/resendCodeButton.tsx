"use client";

import { toastErrors } from "@/config/http";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const COOLDOWN_S = 60;

type ResendCodeButtonType = {
  /** Envia um código novo; devolver false cancela sem aviso (ex.: e-mail inválido). */
  onResend: () => Promise<boolean | void>;
  disabled?: boolean;
};

/** "Reenviar código" com espera de 1 minuto entre pedidos. */
export const ResendCodeButton = ({ onResend, disabled }: ResendCodeButtonType) => {
  const [wait, setWait] = useState(0);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const resend = async () => {
    setSending(true);
    try {
      if ((await onResend()) === false) return;
      toast("Enviamos um código novo. Confira seu e-mail.", { type: "success" });
      setWait(COOLDOWN_S);
    } catch (error) {
      toastErrors(error);
    } finally {
      setSending(false);
    }
  };

  return (
    <button
      type="button"
      onClick={resend}
      disabled={disabled || sending || wait > 0}
      className="text-sm font-semibold text-private hover:underline underline-offset-2 disabled:text-muted disabled:no-underline disabled:cursor-not-allowed"
    >
      {wait > 0 ? `Reenviar código em ${wait}s` : sending ? "Enviando…" : "Reenviar código"}
    </button>
  );
};
