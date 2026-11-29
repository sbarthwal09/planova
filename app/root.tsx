import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import {useCallback, useEffect, useState} from "react";
import {
  getCurrentUser,
  onAuthStateChanged,
  signIn as puterSignIn,
  signOut as puterSignOut
} from "../lib/puter.action";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}


const DEFAULT_AUTH_STATE: AuthState = {
  isSignedIn: false,
  userName: null,
  userId: null,
}

const AUTH_REFRESH_ATTEMPTS = 5;
const AUTH_REFRESH_DELAY_MS = 200;

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export default function App() {
  const [authState, setAuthState] = useState<AuthState>(DEFAULT_AUTH_STATE);

  const refreshAuth = useCallback(async () => {
    try{
      const user = await getCurrentUser();

      setAuthState({
        isSignedIn: !!user,
        userName: user?.username || null,
        userId: user?.uuid || null,
      });

      return !!user;
    }catch{
      setAuthState(DEFAULT_AUTH_STATE);
      return false;
    }
  }, []);

  const refreshAuthUntil = useCallback(async (expectedSignedIn: boolean) => {
    let signedIn = false;

    for (let attempt = 0; attempt < AUTH_REFRESH_ATTEMPTS; attempt++) {
      signedIn = await refreshAuth();

      if (signedIn === expectedSignedIn) {
        return signedIn;
      }

      if (attempt < AUTH_REFRESH_ATTEMPTS - 1) {
        await delay(AUTH_REFRESH_DELAY_MS);
      }
    }

    return signedIn;
  }, [refreshAuth]);

  useEffect(() => {
    void refreshAuth();

    return onAuthStateChanged(() => {
      void refreshAuth();
    });
  }, [refreshAuth]);

  const signIn = useCallback(async () => {
    await puterSignIn();
    return await refreshAuthUntil(true);
  }, [refreshAuthUntil]);

  const signOut = useCallback(async () => {
    await puterSignOut();
    return await refreshAuthUntil(false);
  }, [refreshAuthUntil]);

  return (
      <main className="min-h-screen bg-background text-foreground relative z-10">
      <Outlet
      context={{
        authState, refreshAuth, signIn, signOut
      } satisfies AuthContext}
      />
      </main>
        )
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
