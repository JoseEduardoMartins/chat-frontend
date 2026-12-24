"use client";

import { ReactNode, useEffect, useRef } from "react";
import { IoClose } from "react-icons/io5";

type DialogType = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

/** Modal nativo (<dialog>): foco preso, Esc fecha e fundo inerte de graça. */
export const Dialog = ({ open, title, onClose, children }: DialogType) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // showModal foca o primeiro botão (fechar); o campo é mais útil.
      dialog
        .querySelector<HTMLElement>("input, textarea, [data-autofocus]")
        ?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
      className="w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-panel p-0 text-fg backdrop:bg-ink/70"
    >
      <div className="flex items-center justify-between px-5 pt-5">
        <h2 className="text-lg font-semibold">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-muted hover:bg-raised hover:text-fg"
          aria-label="Fechar"
        >
          <IoClose className="size-5" />
        </button>
      </div>
      <div className="px-5 pb-5 pt-4">{open && children}</div>
    </dialog>
  );
};
