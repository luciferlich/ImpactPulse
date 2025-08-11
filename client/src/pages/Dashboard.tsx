import { Header } from "@/components/Header";
import { ControlPanel } from "@/components/ControlPanel";
import { LiveAlerts } from "@/components/LiveAlerts";
import { NotificationBanner } from "@/components/NotificationBanner";

export default function Dashboard() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ControlPanel />
        <div className="mt-8">
          <LiveAlerts />
        </div>
      </main>
      <NotificationBanner />
    </div>
  );
}
