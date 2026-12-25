import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { Toaster } from "../components/ui/sonner";
import { loadGame, useGameReady } from "../game/store";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Backpack, BookOpen, Layers, Mountain } from "lucide-react";

const description =
  "Beta is a conversation game for two, themed on bouldering: send problems, name the route with a new word, and keep it in your Beta Book.";

const tabs = [
  { to: "/", title: "Climb", icon: Mountain },
  { to: "/guidebook", title: "Guidebook", icon: Layers },
  { to: "/betabook", title: "Beta Book", icon: BookOpen },
  { to: "/bag", title: "Chalk Bag", icon: Backpack },
] as const;

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Beta" },
      { name: "description", content: description },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: "Beta" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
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

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const ready = useGameReady();
  const pathname = useLocation({ select: (l) => l.pathname });
  // As in the phone app, the tab bar belongs to the four main screens only.
  const onTab = tabs.some((tab) => tab.to === pathname);

  // The game is saved in this browser, so it is read once the page is open.
  useEffect(() => {
    loadGame();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-20 hidden border-b-2 border-border bg-card sm:block">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5">
            <Link to="/" className="text-[28px] leading-[34px] font-bold">
              Beta
            </Link>
            <nav aria-label="Main" className="hidden gap-1 sm:flex">
              {tabs.map((tab) => (
                <Link
                  key={tab.to}
                  to={tab.to}
                  activeOptions={{ exact: true }}
                  className="flex min-h-11 items-center gap-2 rounded-md border-2 border-transparent px-3 hover:bg-muted"
                  activeProps={{
                    className:
                      "border-border! bg-primary font-bold text-primary-foreground hover:bg-primary",
                  }}
                >
                  <tab.icon className="size-5" aria-hidden />
                  {tab.title}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        {ready ? <Outlet /> : null}
        {onTab ? (
          <nav
            aria-label="Main"
            className="fixed inset-x-6 bottom-4 z-20 mx-auto grid max-w-sm grid-cols-4 gap-1 rounded-full border border-foreground/10 bg-card p-1 shadow-lg sm:hidden"
          >
            {tabs.map((tab) => (
              <Link
                key={tab.to}
                to={tab.to}
                activeOptions={{ exact: true }}
                className="flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-full font-sans text-[12px] leading-[15px] font-bold text-foreground"
                activeProps={{ className: "bg-foreground/8 text-tab-active!" }}
              >
                <tab.icon className="size-6" aria-hidden />
                <span className="max-w-full truncate">{tab.title}</span>
              </Link>
            ))}
          </nav>
        ) : null}
      </div>
      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}
