import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { CreateCampaignModal } from "./components/CreateCampaignModal";
import { Header } from "./components/Header";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { CampaignDetailPage } from "./pages/CampaignDetailPage";
import { HomePage } from "./pages/HomePage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
});

function AppInner() {
  const [selectedCampaignId, setSelectedCampaignId] = useState<bigint | null>(
    null,
  );
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { loginStatus } = useInternetIdentity();
  const isLoggedIn = loginStatus === "success";

  function handleCreateCampaign() {
    if (!isLoggedIn) return;
    setShowCreateModal(true);
  }

  return (
    <div className="min-h-screen bg-background">
      <Header onCreateCampaign={handleCreateCampaign} />

      {selectedCampaignId !== null ? (
        <CampaignDetailPage
          campaignId={selectedCampaignId}
          onBack={() => setSelectedCampaignId(null)}
        />
      ) : (
        <HomePage
          onSelectCampaign={setSelectedCampaignId}
          onCreateCampaign={handleCreateCampaign}
        />
      )}

      <CreateCampaignModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />

      <footer className="border-t border-border bg-card/50 py-8 mt-16">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()}. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>

      <Toaster richColors position="bottom-right" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppInner />
    </QueryClientProvider>
  );
}
