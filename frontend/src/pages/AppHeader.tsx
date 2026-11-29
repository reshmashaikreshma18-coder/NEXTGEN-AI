import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export function BrandMark() {
  return (
    <Link to="/" className="group flex items-center gap-2.5" data-testid="brand-home-link">
      <span className="relative grid size-9 place-items-center rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 shadow-lg shadow-violet-900/40 transition-transform duration-300 group-hover:-rotate-6">
        <span className="font-heading text-lg font-extrabold text-white">N</span>
        <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-violet-300 ring-2 ring-[#0B0F19]" />
      </span>
      <span className="font-heading text-lg font-bold tracking-tight text-white">
        NEXTGEN <span className="text-gradient">AI</span>
      </span>
    </Link>
  );
}

export function AppHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-40 border-b border-indigo-900/40 bg-[#0B0F19]/80 shadow-lg shadow-black/20 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <BrandMark />
        <nav className="flex items-center gap-2">{children}</nav>
      </div>
    </header>
  );
}
