import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/checkout/return")({
  validateSearch: (search: Record<string, unknown>): { session_id?: string } => ({
    session_id: typeof search.session_id === "string" ? search.session_id : undefined,
  }),
  component: CheckoutReturn,
});

function CheckoutReturn() {
  const { session_id } = Route.useSearch();
  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4">
      <div className="max-w-md rounded-2xl border border-g2 bg-white p-8 text-center shadow-elegant">
        <h1 className="font-serif text-3xl text-t1">Welcome to vaani Pro</h1>
        <p className="mt-2 text-sm text-t2">
          Your purchase is being activated. It usually takes a few seconds for perks to appear on your profile.
        </p>
        {session_id && (
          <p className="mt-3 text-xs text-t2 break-all">Ref: {session_id}</p>
        )}
        <a
          href="/home"
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-pu px-5 py-2.5 text-sm font-medium text-white hover:bg-pu2"
        >
          Back to vaani
        </a>
      </div>
    </div>
  );
}
