import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { z } from "zod";

const searchSchema = z.object({
  token_hash: z.string().optional(),
  type: z
    .enum([
      "signup",
      "recovery",
      "magiclink",
      "invite",
      "email_change",
      "email",
    ])
    .optional(),
  redirect_to: z.string().optional(),
});

export const Route = createFileRoute("/auth/confirm")({
  validateSearch: (s) => searchSchema.parse(s),
  head: () => ({ meta: [{ title: "Confirming — vaani" }] }),
  component: ConfirmPage,
});

function ConfirmPage() {
  const { token_hash, type, redirect_to } = Route.useSearch();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!token_hash || !type) {
        setError("Missing confirmation token.");
        return;
      }
      const { error } = await supabase.auth.verifyOtp({
        token_hash,
        type: type as "signup" | "recovery" | "magiclink" | "invite" | "email_change" | "email",
      });
      if (cancelled) return;
      if (error) {
        setError(error.message);
        return;
      }
      toast.success("Confirmed!");
      navigate({ to: (redirect_to as "/home") || "/home" });
    })();
    return () => {
      cancelled = true;
    };
  }, [token_hash, type, redirect_to, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4">
      <div className="w-full max-w-[380px] text-center">
        <div className="font-serif text-4xl text-t1">vaani</div>
        {error ? (
          <p className="mt-6 text-sm text-red-600">{error}</p>
        ) : (
          <p className="mt-6 text-sm text-t2">Confirming your email…</p>
        )}
      </div>
    </div>
  );
}
