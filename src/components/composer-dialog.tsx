import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { VaakComposer } from "./vaak-composer";

export function ComposerDialog({
  open,
  onOpenChange,
  replyTo,
  sabhaId,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  replyTo?: string;
  sabhaId?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl border-g2 sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">
            {replyTo ? "Reply" : "Create a post"}
          </DialogTitle>
        </DialogHeader>
        <VaakComposer
          autoFocus
          replyTo={replyTo}
          sabhaId={sabhaId}
          compact
          onPosted={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
