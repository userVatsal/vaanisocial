import { Link } from "@tanstack/react-router";
import { Apple, Smartphone, ArrowRight, X } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

export function ComingSoonModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl border-g2 sm:max-w-[440px]">
        <button
          onClick={() => onOpenChange(false)}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-full p-1.5 text-t2 hover:bg-g1"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="flex items-center justify-center gap-3 pt-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-t1 text-white">
            <Apple className="h-5 w-5" />
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-t1 text-white">
            <Smartphone className="h-5 w-5" />
          </div>
        </div>
        <h2 className="mt-3 text-center font-serif text-2xl text-t1">
          iOS &amp; Android apps coming soon
        </h2>
        <p className="mt-2 text-center text-sm leading-relaxed text-t2">
          We&rsquo;re polishing the native apps for the App Store and Play Store.
          In the meantime, vaani works beautifully on the web — and you can add
          it to your home screen in one tap.
        </p>
        <Link
          to="/signup"
          onClick={() => onOpenChange(false)}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-pu px-5 py-3 text-sm font-semibold text-white hover:bg-pu2"
        >
          Join the web preview <ArrowRight className="h-4 w-4" />
        </Link>
        <p className="mt-3 text-center text-xs text-t3">
          Free · No credit card · Takes 30 seconds
        </p>
      </DialogContent>
    </Dialog>
  );
}
