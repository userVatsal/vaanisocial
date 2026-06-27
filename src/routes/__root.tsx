import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { Toaster } from "sonner";

import appCss from "../styles.css?url";
import { supabase } from "@/integrations/supabase/client";
import { SessionProvider } from "@/hooks/use-session";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4">
      <div className="max-w-md text-center">
        <h1 className="font-serif text-7xl text-t1">404</h1>
        <h2 className="mt-4 text-xl font-medium text-t1">Page not found</h2>
        <p className="mt-2 text-sm text-t2">That page doesn't exist on vaani.</p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl bg-pu px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-pu2"
          >
            Back home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4">
      <div className="max-w-md text-center">
        <h1 className="font-serif text-2xl text-t1">Something didn't load</h1>
        <p className="mt-2 text-sm text-t2">{error.message}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-xl bg-pu px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-pu2"
          >
            Try again
          </button>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl border border-g2 bg-white px-5 py-2.5 text-sm font-medium text-t1 transition-colors hover:bg-g1"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "vaani — The Voice of Bharat" },
      {
        name: "description",
        content:
          "vaani is an Indian social platform — text-first, community-led, built from scratch for Bharat and the global Indian diaspora.",
      },
      { property: "og:site_name", content: "vaani" },
      { property: "og:title", content: "vaani — The Voice of Bharat" },
      {
        property: "og:description",
        content:
          "An Indian social platform for meaningful conversations, communities and creators across Bharat and the diaspora.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "vaani — The Voice of Bharat" },
      {
        name: "twitter:description",
        content:
          "An Indian social platform for meaningful conversations, communities and creators across Bharat and the diaspora.",
      },
      {
        property: "og:image",
        content:
          "https://storage.googleapis.com/gpt-engineer-file-uploads/KMyaiPDiMFWyEIcPMhgojSYRovG2/social-images/social-1778849414977-vaani_social_image.webp",
      },
      {
        name: "twitter:image",
        content:
          "https://storage.googleapis.com/gpt-engineer-file-uploads/KMyaiPDiMFWyEIcPMhgojSYRovG2/social-images/social-1778849414977-vaani_social_image.webp",
      },
      { name: "google-site-verification", content: "oocwMmskFzU31HSK4CB3_pmOBlVsLLdovPI6xrIjzBo" },
      { name: "theme-color", content: "#7c3aed" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "vaani" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/icons/icon-192.png" },
      { rel: "icon", type: "image/png", sizes: "512x512", href: "/icons/icon-512.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap",
      },
    ],
    scripts: [
      {
        src: "https://www.googletagmanager.com/gtag/js?id=G-5QRE9PG977",
        async: true,
      },
      {
        children: `window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', 'G-5QRE9PG977');`,
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              name: "vaani",
              url: "https://vaani.life",
              logo: "https://storage.googleapis.com/gpt-engineer-file-uploads/KMyaiPDiMFWyEIcPMhgojSYRovG2/social-images/social-1778849414977-vaani_social_image.webp",
              description:
                "An Indian social platform — text-first, community-led, built for Bharat.",
            },
            {
              "@type": "WebSite",
              name: "vaani",
              url: "https://vaani.life",
            },
          ],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function AuthSync() {
  const router = useRouter();
  const queryClient = useQueryClient();
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      router.invalidate();
      queryClient.invalidateQueries();
    });
    return () => subscription.unsubscribe();
  }, [router, queryClient]);
  return null;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <AuthSync />
        <Outlet />
        <Toaster position="top-center" richColors closeButton />
      </SessionProvider>
    </QueryClientProvider>
  );
}
