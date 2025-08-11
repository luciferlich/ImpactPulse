import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { ThemeToggle } from "./ThemeToggle";
import logoLight from "@assets/2_1754936159246.png";
import logoDark from "@assets/1_1754936159244.png";

export function Header() {
  const { data: status } = useQuery({
    queryKey: ["/api/status"],
    refetchInterval: 30000, // Update every 30 seconds
  });

  const isConnected = status?.newsApi === 'connected' || status?.twitterApi === 'connected';

  return (
    <header className="glass border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-lg overflow-hidden bg-white dark:bg-gray-900 p-1">
              <img 
                src={logoDark} 
                alt="μ.a² Logo" 
                className="w-full h-full object-contain dark:hidden"
              />
              <img 
                src={logoLight} 
                alt="μ.a² Logo" 
                className="w-full h-full object-contain hidden dark:block"
              />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-foreground">μ.a² Financial Intelligence</h1>
              <p className="text-sm text-muted-foreground">High-Impact Market Analysis</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className={`status-indicator ${isConnected ? 'status-connected' : 'status-error'}`}></div>
              <span className="text-sm text-muted-foreground">
                {isConnected ? 'Live' : 'Disconnected'}
              </span>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
