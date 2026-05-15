import { createFileRoute } from "@tanstack/react-router";
import { FollowList } from "@/components/follow-list";

export const Route = createFileRoute("/_app/profile/$username/following")({
  head: ({ params }) => ({ meta: [{ title: `@${params.username} following — vaani` }] }),
  component: () => {
    const { username } = Route.useParams();
    return <FollowList username={username} kind="following" />;
  },
});
