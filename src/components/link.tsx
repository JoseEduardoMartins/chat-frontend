import LinkNext from "next/link";
import { ReactNode } from "react";

export type LinkType = { href: string; children: ReactNode };

export const Link = ({ href, children }: LinkType) => (
  <LinkNext
    className="font-semibold text-private hover:underline underline-offset-2"
    href={href}
  >
    {children}
  </LinkNext>
);
