import { type LucideIcon, NotebookPenIcon } from "lucide-react";

type NavLinkItem = { title: string; href: string; icon?: LucideIcon };

export const NAV_LINKS: NavLinkItem[] = [
  {
    title: "About",
    href: "/about",
  },
  {
    title: "Blog",
    href: "/blog",
    icon: NotebookPenIcon,
  },
  {
    title: "Books",
    href: "/#books",
  },
  {
    title: "Refund Policy",
    href: "/refund-policy",
  },
  {
    title: "Contact",
    href: "mailto:hello@archbysha.com",
  },
];
