import { Outlet, Link, useLocation } from "react-router-dom";
import { FileText, Settings, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { LayoutFooterAd } from "./LayoutFooterAd";

export function AppLayout() {
  const location = useLocation();
  const appName = import.meta.env.VITE_PUBLIC_APP_NAME ?? "Resume Forge";
  const isEditor = location.pathname.startsWith("/editor/");
  const isHome = location.pathname === "/";

  return (
    <div className="flex min-h-screen flex-col">
      <header
        className={cn(
          "sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-lg",
          isEditor && "bg-card/95",
        )}
      >
        <div
          className={cn(
            "flex h-14 items-center justify-between px-4",
            isEditor ? "max-w-none" : "mx-auto max-w-5xl",
          )}
        >
          <div className="flex items-center gap-3">
            {isEditor && (
              <Link
                to="/"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <ChevronLeft className="h-4 w-4" />
              </Link>
            )}
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
                R
              </div>
              <span className="font-semibold tracking-tight">{appName}</span>
            </Link>
          </div>

          <nav className="flex items-center gap-0.5 rounded-lg border border-border bg-card p-0.5">
            <Link
              to="/"
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                isHome
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <FileText className="h-3.5 w-3.5" />
              简历
            </Link>
            <Link
              to="/settings"
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                location.pathname === "/settings"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Settings className="h-3.5 w-3.5" />
              设置
            </Link>
          </nav>
        </div>
      </header>

      <main
        className={cn(
          "flex-1",
          isEditor ? "flex flex-col overflow-hidden" : "mx-auto w-full max-w-5xl px-4 py-10",
        )}
      >
        <Outlet />
      </main>

      {!isEditor && (
        <footer className="border-t border-border/60 py-8">
          <div className="mx-auto max-w-5xl px-4 text-center text-xs text-muted-foreground">
            <p>数据仅存于本机浏览器 · 不上传服务器</p>
            <LayoutFooterAd />
          </div>
        </footer>
      )}
    </div>
  );
}
