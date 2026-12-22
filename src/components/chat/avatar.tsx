import { ConversationType } from "@/services/chat";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";

type AvatarType = {
  name: string;
  type?: ConversationType | "user";
  online?: boolean;
  size?: "sm" | "md";
};

const sizes = { sm: "size-9 text-sm", md: "size-11 text-base" };

/** Sala pública = "#" âmbar quadrado; pessoa = iniciais em círculo verde-azulado. */
export const Avatar = ({ name, type = "user", online, size = "md" }: AvatarType) => {
  if (type === "public")
    return (
      <span
        aria-hidden
        className={`${sizes[size]} shrink-0 grid place-items-center rounded-xl bg-public-soft text-public font-bold`}
      >
        #
      </span>
    );

  return (
    <span aria-hidden className={`${sizes[size]} relative shrink-0`}>
      <span className="size-full grid place-items-center rounded-full bg-private-soft text-private font-semibold">
        {initials(name)}
      </span>
      {online && (
        <span className="absolute bottom-0 right-0 size-3 rounded-full bg-private ring-2 ring-ink" />
      )}
    </span>
  );
};
