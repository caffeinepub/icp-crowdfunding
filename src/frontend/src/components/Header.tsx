import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Wallet, Zap } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { shortenPrincipal } from "../lib/campaign";

interface HeaderProps {
  onCreateCampaign: () => void;
}

export function Header({ onCreateCampaign }: HeaderProps) {
  const { login, clear, loginStatus, identity, isInitializing } =
    useInternetIdentity();
  const isLoggedIn = loginStatus === "success" && !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-xl">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20">
            <Zap className="h-4 w-4 text-primary" />
          </div>
          <span className="font-display text-xl font-700 tracking-tight text-foreground">
            Fund<span className="text-primary">Wave</span>
          </span>
        </div>

        <nav className="flex items-center gap-3">
          {isLoggedIn && (
            <Button
              onClick={onCreateCampaign}
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
              data-ocid="header.primary_button"
            >
              + New Campaign
            </Button>
          )}

          {isInitializing ? (
            <div
              className="h-9 w-24 animate-pulse rounded-md bg-muted"
              data-ocid="auth.loading_state"
            />
          ) : isLoggedIn ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1.5">
                <Wallet className="h-3.5 w-3.5 text-primary" />
                <span className="font-mono text-xs text-muted-foreground">
                  {shortenPrincipal(identity.getPrincipal())}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={clear}
                className="border-border text-muted-foreground hover:text-foreground"
                data-ocid="auth.secondary_button"
              >
                Sign Out
              </Button>
            </div>
          ) : (
            <Button
              onClick={login}
              disabled={isLoggingIn}
              variant="outline"
              className="border-primary/50 text-primary hover:bg-primary/10"
              data-ocid="auth.primary_button"
            >
              {isLoggingIn ? "Connecting..." : "Connect Wallet"}
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
