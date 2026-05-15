import { createFileRoute } from "@tanstack/react-router";
import { FollowList } from "@/components/follow-list";

export const Route = createFileRoute("/_app/profile/$username/followers")({
  head: ({ params }) => ({ meta: [{ title: `@${params.username} followers — vaani` }] }),
  component: () => {
    const { username } = Route.useParams();
    return <FollowList username={username} kind="followers" />;
  },
});
