import { useFormContext } from "react-hook-form";
import { IconType } from "react-icons";

export type InputTextType = {
  name: string;
  type?: "text" | "email";
  placeholder?: string;
  required?: boolean;
  size?: "small" | "average" | "big";
  firstIcon?: IconType;
  lastIcon?: IconType;
};

const sizeClass = {
  small: " mt-1 p-4 max-h-10",
  average: " mt-1 p-4 max-h-14",
  big: " mt-1 p-8 max-h-18",
};

export const InputText = ({
  name,
  type = "text",
  placeholder,
  required = false,
  size = "average",
  ...props
}: InputTextType) => {
  const { register } = useFormContext();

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
      {props.firstIcon && (
        <div className="flex text-muted">
          <props.firstIcon className="cursor-pointer size-6" />
        </div>
      )}
      <input
        id={name}
        className="w-full border-0 bg-transparent outline-none focus-visible:outline-none placeholder:text-muted/60"
        type={type}
        placeholder={placeholder}
        {...register(name, {
          required,
        })}
      />
      {props.lastIcon && (
        <div className="flex text-muted">
          <props.lastIcon className="cursor-pointer size-6" />
        </div>
      )}
    </div>
  );
};
