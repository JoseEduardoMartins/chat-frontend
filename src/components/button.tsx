import { ReactNode } from "react";

export type ButtonType = {
  type?: "submit" | "button";
  variant?: "primary" | "ghost";
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
};

const variants = {
  primary: "bg-private-deep hover:bg-private-deep/80 text-fg",
  ghost: "bg-transparent hover:bg-raised text-muted hover:text-fg",
};

export const Button = ({
  type = "submit",
  variant = "primary",
  disabled,
  onClick,
  children,
}: ButtonType) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`flex justify-center items-center gap-2 px-4 py-2.5 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]}`}
    >
      {children}
    </button>
  );
};
