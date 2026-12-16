import type { AnchorHTMLAttributes } from "react";
import { BASE_PATH } from "@/lib/site";

/**
 * Plain link inside the site, prefixed with the deploy base path. The site is a few static
 * pages, so full page loads are used instead of next/link's client-side segment fetching.
 */
export function SiteLink({ href, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a href={`${BASE_PATH}${href}`} {...rest} />;
}
