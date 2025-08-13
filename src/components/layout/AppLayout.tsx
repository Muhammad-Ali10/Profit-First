import { ReactNode } from "react";
import { AppHeader } from "@/components/layout/AppHeader";

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <main className="flex-1 py-8">
        <div className="container">
          {children}
        </div>
      </main>
      <footer className="border-t py-6 text-sm text-muted-foreground">
        <div className="container flex items-center justify-between">
          <span>© {new Date().getFullYear()} Profit First Plan Tracker</span>
          <a href="#" className="hover:underline">Privacy</a>
        </div>
      </footer>
    </div>
  );
}
