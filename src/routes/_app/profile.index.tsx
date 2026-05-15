import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useSession } from "@/hooks/use-session";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_app/profile/")({
  component: ProfileRedirect,
});

function ProfileRedirect() {
  const { user } = useSession();
  const navigate = useNavigate();
  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("username").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (data?.username) navigate({ to: "/profile/$username", params: { username: data.username } });
    });
  }, [user, navigate]);
  return <p className="px-5 py-12 text-center text-sm text-t2">Loading profile…</p>;
}
