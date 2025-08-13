import { Link, useNavigate } from "react-router-dom";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/hooks/use-toast";

export function AppHeader() {
  const { user, subscribed, signOut, refreshSubscription } = useAuth();
  const navigate = useNavigate();

  const handleSubscribe = async () => {
    if (!user) {
      navigate("/signin");
      return;
    }
    // Demo-only: mark as subscribed locally
    const cached = JSON.parse(localStorage.getItem("pfpt_auth") || "{}");
    localStorage.setItem("pfpt_auth", JSON.stringify({ ...cached, subscribed: true }));
    await refreshSubscription();
    toast({ title: "Subscription activated (demo)", description: "Stripe will be connected next." });
    navigate("/onboarding");
  };

  return (
    <header className="w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between">
        <Link to="/" className="font-semibold">
          Profit First Plan Tracker
        </Link>
        <nav className="flex items-center gap-2">
          {user && subscribed ? (
            <>
              <Link to="/dashboard"><Button variant="ghost">Dashboard</Button></Link>
              <Link to="/tracker"><Button variant="ghost">Quarter Tracker</Button></Link>
              <Link to="/allocations"><Button variant="ghost">Allocations</Button></Link>
              <Link to="/reports"><Button variant="ghost">Reports</Button></Link>
              <Button variant="outline" onClick={() => signOut()}>Sign out</Button>
            </>
          ) : (
            <>
              <Link to="/signin"><Button variant="ghost">Sign in</Button></Link>
              <Button variant="hero" size="sm" onClick={handleSubscribe}>Subscribe</Button>
            </>
          )}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
