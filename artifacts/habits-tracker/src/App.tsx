import * as React from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";

// Define lazy loaded components (or direct imports)
const TodayPage = React.lazy(() => import("@/pages/today").then(m => ({ default: m.default })));
const HabitsPage = React.lazy(() => import("@/pages/habits").then(m => ({ default: m.default })));
const StatsPage = React.lazy(() => import("@/pages/stats").then(m => ({ default: m.default })));
const GuidePage = React.lazy(() => import("@/pages/guide").then(m => ({ default: m.default })));

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <React.Suspense fallback={<div className="flex h-[50vh] items-center justify-center text-muted-foreground">Loading...</div>}>
        <Switch>
          <Route path="/" component={TodayPage} />
          <Route path="/habits" component={HabitsPage} />
          <Route path="/stats" component={StatsPage} />
          <Route path="/guide" component={GuidePage} />
          <Route component={NotFound} />
        </Switch>
      </React.Suspense>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
