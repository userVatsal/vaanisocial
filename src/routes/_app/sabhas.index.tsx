import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/sabhas/")({
  beforeLoad: () => {
    throw redirect({ to: "/communities", replace: true });
  },
});
