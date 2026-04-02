import { Link, useLocation } from "wouter";
import { Home, ListTodo, BarChart3, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

const navItems = [
  { path: "/", label: "Today", icon: Home },
  { path: "/habits", label: "Habits", icon: ListTodo },
  { path: "/stats", label: "Stats", icon: BarChart3 },
  { path: "/guide", label: "Guide", icon: BookOpen },
];

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row w-full bg-background">
      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-t border-border pb-safe">
        <div className="flex items-center justify-around p-2">
          {navItems.map((item) => {
            const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
            const Icon = item.icon;
            
            return (
              <Link key={item.path} href={item.path} className="flex-1 flex flex-col items-center justify-center py-2 px-1 text-xs">
                <div className={cn(
                  "p-1.5 rounded-xl transition-all duration-300 ease-out mb-1",
                  isActive ? "bg-primary/10 text-primary scale-110" : "text-muted-foreground hover:bg-muted"
                )}>
                  <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className={cn(
                  "font-medium transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col fixed inset-y-0 left-0 border-r border-border bg-card/30 backdrop-blur-sm">
        <div className="p-6">
          <h1 className="text-2xl font-serif font-bold text-foreground">Rituals</h1>
          <p className="text-sm text-muted-foreground mt-1">Daily habits tracker</p>
        </div>
        
        <nav className="flex-1 px-4 space-y-1 mt-2">
          {navItems.map((item) => {
            const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
            const Icon = item.icon;
            const isGuide = item.path === "/guide";

            return (
              <div key={item.path}>
                {isGuide && (
                  <div className="pt-3 pb-1 px-1">
                    <div className="border-t border-border mb-3" />
                    <p className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-widest px-3">Resources</p>
                  </div>
                )}
                <Link 
                  href={item.path}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300",
                    isActive 
                      ? "bg-primary/10 text-primary font-medium" 
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  )}
                >
                  <Icon className={cn("w-5 h-5 transition-transform duration-300", isActive && "scale-110")} strokeWidth={isActive ? 2.5 : 2} />
                  {item.label}
                </Link>
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:pl-64 pb-20 md:pb-0 w-full max-w-5xl mx-auto">
        <div className="p-4 md:p-8 lg:p-12 min-h-full">
          {children}
        </div>
      </main>
    </div>
  );
}
