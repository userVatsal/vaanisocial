import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/vaak/$id")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/post/$id", params: { id: params.id }, replace: true });
  },
});
