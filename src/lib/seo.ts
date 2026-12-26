export const SITE_NAME = "DietYuk";
export const SITE_URL =
  (typeof import.meta !== "undefined" &&
    (import.meta as { env?: Record<string, string | undefined> }).env?.["VITE_SITE_URL"]) ||
  "https://dietyuk.club";

export const DEFAULT_OG_IMAGE = `${SITE_URL}/icons/icon-512.png`;

export interface PageSeoOptions {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: "website" | "article";
}

/**
 * Menghasilkan array meta tags dan links (termasuk canonical) yang konsisten
 * untuk SEO, OpenGraph, dan Twitter Cards pada setiap route TanStack Router.
 */
export function buildPageHead({
  title,
  description,
  path = "/",
  noIndex = false,
  ogTitle,
  ogDescription,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = "website",
}: PageSeoOptions) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${SITE_URL}${normalizedPath === "/" ? "" : normalizedPath}`;
  const resolvedOgTitle = ogTitle ?? title;
  const resolvedOgDescription = ogDescription ?? description;

  return {
    meta: [
      { title },
      { name: "description", content: description },
      {
        name: "robots",
        content: noIndex ? "noindex, nofollow" : "index, follow",
      },
      { property: "og:title", content: resolvedOgTitle },
      { property: "og:description", content: resolvedOgDescription },
      { property: "og:type", content: ogType },
      { property: "og:url", content: canonicalUrl },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "id_ID" },
      { property: "og:image", content: ogImage },
      { property: "og:image:alt", content: resolvedOgTitle },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: resolvedOgTitle },
      { name: "twitter:description", content: resolvedOgDescription },
      { name: "twitter:image", content: ogImage },
    ],
    links: [{ rel: "canonical", href: canonicalUrl }],
  };
}
