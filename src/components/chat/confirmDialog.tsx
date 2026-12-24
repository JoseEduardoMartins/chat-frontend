"use client";

import { useState } from "react";
import { Dialog } from "./dialog";

type ConfirmDialogType = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => Promise<void> | void;
  onClose: () => void;
};

/** Confirmação para ações que não têm volta (apagar, sair). */
export const ConfirmDialog = ({
  open,
  title,
  description,
  confirmLabel,
  onConfirm,
  onClose,
}: ConfirmDialogType) => {
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <p className="text-sm text-muted">{description}</p>
      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          data-autofocus
          className="rounded-xl px-4 py-2 font-medium text-muted hover:bg-raised hover:text-fg"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={confirm}
          disabled={busy}
          className="rounded-xl bg-danger/90 px-4 py-2 font-semibold text-ink hover:bg-danger disabled:opacity-50"
        >
          {busy ? "Aguarde…" : confirmLabel}
        </button>
      </div>
    </Dialog>
  );
};
