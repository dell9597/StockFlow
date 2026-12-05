import Link from "next/link";
import { Layers3 } from "lucide-react";
import { navigation } from "@/lib/modules";

export function Navigation({ path, onNavigate }: { path: string; onNavigate?: () => void }) {
  const links = navigation.map(({ name, href, icon: Icon }) => (
    <Link
      key={href}
      href={href}
      aria-current={path === href ? "page" : undefined}
      onClick={onNavigate}
      className="nav-link"
    >
      <Icon aria-hidden size={18} />
      {name}
    </Link>
  ));
  return (
    <div className="flex h-full flex-col p-5">
      <Link
        href="/"
        onClick={onNavigate}
        className="mb-11 flex items-center gap-2.5 text-xl font-bold tracking-tight"
      >
        <span className="grid size-9 place-items-center rounded-lg bg-primary text-white">
          <Layers3 size={21} />
        </span>
        StockFlow
      </Link>
      <nav
        aria-label="Main navigation"
        className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto"
      >
        <p className="nav-label">Workspace</p>
        {links.slice(0, 5)}
        <div className="mt-auto border-t border-border pt-4">{links.slice(5)}</div>
      </nav>
    </div>
  );
}
