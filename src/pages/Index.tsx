import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <AppLayout>
      <section className="relative overflow-hidden rounded-2xl border p-10 md:p-16 interactive">
        <div className="max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-bold leading-tight">
            Profit First Plan Tracker
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Modern, subscription-only Profit First planning with spreadsheet-like weekly tracking, auto-recalc, and beautiful insights.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button variant="hero" size="xl" onClick={() => navigate(user ? "/onboarding" : "/signin")}>Get Started</Button>
            <Button variant="outline" size="xl" onClick={() => navigate("/signin")}>Sign in</Button>
          </div>
        </div>
      </section>
      <section className="grid gap-6 md:grid-cols-3 mt-10">
        <div className="rounded-xl border p-6 interactive">
          <h3 className="font-semibold">Spreadsheet-like Grid</h3>
          <p className="mt-2 text-sm text-muted-foreground">Keyboard nav, multi-cell paste, undo/redo, currency formats.</p>
        </div>
        <div className="rounded-xl border p-6 interactive">
          <h3 className="font-semibold">Profit First Allocations</h3>
          <p className="mt-2 text-sm text-muted-foreground">Auto-calc profit, owner’s pay, tax, and OPEX from Real Revenue.</p>
        </div>
        <div className="rounded-xl border p-6 interactive">
          <h3 className="font-semibold">Stripe‑secured Access</h3>
          <p className="mt-2 text-sm text-muted-foreground">Subscriber-only access. Fast onboarding. Exports and reports.</p>
        </div>
      </section>
    </AppLayout>
  );
};

export default Index;
