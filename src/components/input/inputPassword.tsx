"use client";

import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export type InputPasswordType = {
  name: string;
  required?: boolean;
  size?: "small" | "average" | "big";
};

const sizeClass = {
  small: " mt-1 p-4 max-h-10",
  average: " mt-1 p-4 max-h-14",
  big: " mt-1 p-8 max-h-18",
};

export const InputPassword = ({
  name,
  required = false,
  size = "average",
}: InputPasswordType) => {
  const { register } = useFormContext();

  const [isVisiblePassword, setIsVisiblePassword] = useState(false);

  const handleInputType = () => {
    setIsVisiblePassword(!isVisiblePassword);
  };

  return (
    <div
      className={`
        flex
        justify-between
        items-center
        rounded-lg
        border
        border-line bg-panel focus-within:border-private
        text-fg
        ${sizeClass[size]}  
      `}
    >
      <input
        id={name}
        className="w-full border-0 bg-transparent outline-none focus-visible:outline-none placeholder:text-muted/60"
        type={isVisiblePassword ? "text" : "password"}
        {...register(name, {
          required,
        })}
      />
      <button
        type="button"
        className="flex text-muted hover:text-fg"
        onClick={handleInputType}
        aria-label={isVisiblePassword ? "Esconder senha" : "Mostrar senha"}
      >
        {isVisiblePassword ? (
          <FaEye className="size-5" />
        ) : (
          <FaEyeSlash className="size-5" />
        )}
      </button>
    </div>
  );
};
