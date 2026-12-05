"use client";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Menu, ChevronDown, PanelsTopLeft } from "lucide-react";
import { navigation, status } from "@/lib/modules";
import { Navigation } from "./navigation";
import { Breadcrumb } from "./breadcrumb";
import { CartDialog } from "@/features/cart/cart-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const query = matchMedia("(min-width: 1024px)");
    const resize = () => {
      if (query.matches) setOpen(false);
    };
    query.addEventListener("change", resize);
    return () => query.removeEventListener("change", resize);
  }, []);
  return (
    <div className="min-h-dvh lg:pl-60">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:z-[60] focus:bg-white focus:p-3"
      >
        Skip to content
      </a>
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-border bg-white lg:block">
        <Navigation path={path} />
      </aside>
      <header className="flex h-16 items-center justify-between gap-2 border-b border-border bg-white px-4 sm:px-8">
        <div className="flex items-center gap-2">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open navigation"
                className="lg:hidden"
              >
                <Menu />
              </Button>
            </DialogTrigger>
            <DialogContent
              aria-describedby={undefined}
              className="inset-y-0 left-0 top-0 h-dvh w-72 max-w-[90vw] translate-x-0 translate-y-0 rounded-none border-0 bg-white p-0"
            >
              <DialogTitle className="sr-only">Navigation</DialogTitle>
              <Navigation path={path} onNavigate={() => setOpen(false)} />
            </DialogContent>
          </Dialog>
          <Breadcrumb current={navigation.find((item) => item.href === path)?.name ?? "Page"} />
        </div>
        <div className="flex items-center gap-1">
          <CartDialog />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" aria-label="Workspace menu">
                <PanelsTopLeft aria-hidden />
                <span className="hidden sm:inline">StockFlow workspace</span>
                <ChevronDown size={14} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {[navigation[5], status].map((item) => (
                <DropdownMenuItem key={item.href} asChild>
                  <Link href={item.href}>{item.name}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-10 xl:px-12"
      >
        {children}
      </main>
    </div>
  );
}
