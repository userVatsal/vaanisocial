import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "vaani:install-dismissed-v1";

function inIframe() {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    // iOS Safari
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function isIOS() {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
}

export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [showIOSHint, setShowIOSHint] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (inIframe() || isStandalone()) return;
    if (localStorage.getItem(DISMISS_KEY)) {
      setDismissed(true);
      return;
    }

    const onBIP = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
    };
    window.addEventListener("beforeinstallprompt", onBIP);

    // iOS: no beforeinstallprompt — show a manual hint after a short delay
    if (isIOS()) {
      const t = setTimeout(() => setShowIOSHint(true), 4000);
      return () => {
        clearTimeout(t);
        window.removeEventListener("beforeinstallprompt", onBIP);
      };
    }

    return () => window.removeEventListener("beforeinstallprompt", onBIP);
  }, []);

  const close = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
    setDeferred(null);
    setShowIOSHint(false);
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice.catch(() => {});
    close();
  };

  if (dismissed) return null;
  if (!deferred && !showIOSHint) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-50 flex justify-center px-3 sm:hidden">
      <div className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl border border-g2 bg-white p-3 shadow-soft">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pu/10 text-pu">
          <Download className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-t1">Install vaani</div>
          {deferred ? (
            <p className="text-xs text-t3">Add vaani to your home screen for a fullscreen app feel.</p>
          ) : (
            <p className="flex items-center gap-1 text-xs text-t3">
              Tap <Share className="inline h-3 w-3" /> then <b className="text-t2">Add to Home Screen</b>.
            </p>
          )}
        </div>
        {deferred && (
          <button
            onClick={install}
            className="rounded-xl bg-pu px-3 py-1.5 text-xs font-medium text-white hover:bg-pu2"
          >
            Install
          </button>
        )}
        <button
          onClick={close}
          aria-label="Dismiss"
          className="rounded-full p-1.5 text-t3 hover:bg-g1 hover:text-t1"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
