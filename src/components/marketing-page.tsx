import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function MarketingPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-page">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 py-6">
        <Link to="/" className="font-serif text-3xl text-t1">vaani</Link>
        <nav className="flex items-center gap-2">
          <Link to="/login" className="rounded-xl px-3 py-1.5 text-sm font-medium text-t1 hover:bg-g1">Sign in</Link>
          <Link to="/signup" className="rounded-xl bg-pu px-3 py-1.5 text-sm font-medium text-white hover:bg-pu2">Join</Link>
        </nav>
      </header>
      <main className="mx-auto max-w-3xl px-6 pb-20">
        <h1 className="mt-6 font-serif text-5xl leading-tight text-t1 md:text-6xl">{title}</h1>
        <div className="prose prose-neutral mt-10 max-w-none text-[17px] leading-relaxed text-t1 [&_h2]:mt-12 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:text-t1 [&_p]:mt-4 [&_p]:text-t2 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:text-t2 [&_li]:mt-1.5 [&_a]:text-pu [&_a]:underline">
          {children}
        </div>
        <footer className="mt-20 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-g2 pt-6 text-sm text-t2">
          <Link to="/" className="hover:text-t1">Home</Link>
          <Link to="/about" className="hover:text-t1">About</Link>
          <Link to="/manifesto" className="hover:text-t1">Manifesto</Link>
          <Link to="/community-guidelines" className="hover:text-t1">Community</Link>
          <Link to="/privacy" className="hover:text-t1">Privacy</Link>
          <Link to="/terms" className="hover:text-t1">Terms</Link>
          <span className="ml-auto">© vaani · Made for Bharat</span>
        </footer>
      </main>
    </div>
  );
}
