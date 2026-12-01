import { siteConfig } from "@/lib/site-config";

export const siteNavLinks = [
  { href: "/apply", label: "Apply 2 Sell" },
  { href: "/about", label: "What's MarketElla?" },
  { href: "/merch", label: "Shop" },
  { href: "/events", label: "Calendar" },
  { href: "/faq", label: "FAQ" },
  { href: siteConfig.socials.linktree, label: "Link Tree" },
  ...(siteConfig.showPodcast ? [{ href: "/podcast", label: "Podcast" }] : []),
];
