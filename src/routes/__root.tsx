import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { type ReactNode } from "react";

import { DietYukProvider } from "@/context/dietyuk-context";
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_TYPE,
  DEFAULT_OG_IMAGE_WIDTH,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";
import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Halaman nggak ketemu</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Kayaknya link yang kamu buka udah pindah atau nggak ada. Yuk balik ke Dashboard DietYuk!
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl dy-grad px-5 py-2.5 text-sm font-bold text-white shadow-md"
          >
            Balik ke Home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Yah, halaman gagal dimuat
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ada kendala teknis sebentar. Coba muat ulang atau balik ke beranda ya.
        </p>
        {import.meta.env.DEV && Boolean(error) && (
          <details className="mt-4 text-left">
            <summary className="text-xs text-muted-foreground cursor-pointer hover:underline text-center">
              Lihat detail kendala teknis
            </summary>
            <pre className="mt-2 p-3 bg-muted rounded-lg text-[11px] text-destructive overflow-auto max-h-40 whitespace-pre-wrap font-mono">
              {error instanceof Error ? `${error.name}: ${error.message}` : String(error)}
            </pre>
          </details>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-xl dy-grad px-4 py-2 text-sm font-bold text-white"
          >
            Coba Lagi
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-input bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-accent"
          >
            Ke Beranda
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#5A8F6E" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { title: "DietYuk — Diet Tanpa Drama, Cukup 3 Jepretan Sehari" },
      {
        name: "description",
        content:
          "Setor 3 foto progres harianmu, auto-unlock hari berikutnya, diingetin Yukie AI di WhatsApp, dan gabung circle Diet Bareng.",
      },
      { property: "og:title", content: "DietYuk — Diet Tanpa Drama" },
      {
        property: "og:description",
        content:
          "3 jepretan sehari, diingetin Yukie AI di WhatsApp, plus circle lari & gym bareng.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "id_ID" },
      { property: "og:image", content: DEFAULT_OG_IMAGE },
      { property: "og:image:secure_url", content: DEFAULT_OG_IMAGE },
      { property: "og:image:type", content: DEFAULT_OG_IMAGE_TYPE },
      { property: "og:image:width", content: DEFAULT_OG_IMAGE_WIDTH },
      { property: "og:image:height", content: DEFAULT_OG_IMAGE_HEIGHT },
      { property: "og:image:alt", content: "DietYuk — Diet Tanpa Drama" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "DietYuk — Diet Tanpa Drama" },
      {
        name: "twitter:description",
        content:
          "3 jepretan sehari, diingetin Yukie AI di WhatsApp, plus circle lari & gym bareng.",
      },
      { name: "twitter:image", content: DEFAULT_OG_IMAGE },
      { name: "twitter:image:alt", content: "DietYuk — Diet Tanpa Drama" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", href: "/icons/dietyuk-logo.png", type: "image/png", sizes: "512x512" },
      { rel: "apple-touch-icon", href: "/icons/icon-192.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_NAME,
    url: SITE_URL,
    image: DEFAULT_OG_IMAGE,
    applicationCategory: "HealthApplication",
    operatingSystem: "Web",
    inLanguage: "id-ID",
    description:
      "Program diet dan nutrisi personal berbasis assessment tubuh, 3 foto progres harian, dan pendampingan Yukie AI di WhatsApp.",
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: DEFAULT_OG_IMAGE,
      },
    },
  };

  return (
    <html lang="id">
      <head>
        <HeadContent />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className="antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <DietYukProvider>
        <Outlet />
      </DietYukProvider>
    </QueryClientProvider>
  );
}
