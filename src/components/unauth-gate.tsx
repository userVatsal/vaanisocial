import { Link } from "@tanstack/react-router";
import { ArrowRight, Lock } from "lucide-react";

type Props = {
  pageName: string;
  description: string;
  features?: string[];
};

/**
 * Shown to visitors who hit an in-app page without being signed in.
 * Avoids the indefinite "Loading…" spinner and gives a clear CTA.
 */
export function UnauthGate({ pageName, description, features }: Props) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:py-20">
      <div className="surface-card p-8 text-center shadow-soft md:p-12">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-pu/10 text-pu">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="mt-5 font-serif text-3xl text-t1 md:text-4xl">
          Sign in to explore {pageName}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-t2">
          {description}
        </p>

        {features && features.length > 0 && (
          <ul className="mx-auto mt-6 max-w-sm space-y-2 text-left text-sm text-t1">
            {features.map((f) => (
              <li key={f} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-pu" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 rounded-xl bg-pu px-5 py-3 text-sm font-semibold text-white hover:bg-pu2"
          >
            Create account <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-xl border border-g2 bg-white px-5 py-3 text-sm font-medium text-t1 hover:bg-g1"
          >
            Sign in
          </Link>
        </div>
        <p className="mt-4 text-xs text-t3">Free · No credit card · 30 seconds</p>
      </div>
    </div>
  );
}
