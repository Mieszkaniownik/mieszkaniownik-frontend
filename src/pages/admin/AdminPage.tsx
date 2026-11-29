import { useState } from "react";
import type { ComponentType } from "react";

import Footer from "../../components/Footer";
import Header from "../../components/Header";
import AdminAudit from "./AdminAudit";
import AdminOffers from "./AdminOffers";
import AdminOverview from "./AdminOverview";
import AdminScraper from "./AdminScraper";
import AdminUsers from "./AdminUsers";

interface AdminTab {
  id: string;
  label: string;
  component: ComponentType;
}

const TABS: AdminTab[] = [
  { id: "overview", label: "Przegląd", component: AdminOverview },
  { id: "scraper", label: "Scraper", component: AdminScraper },
  { id: "users", label: "Użytkownicy", component: AdminUsers },
  { id: "offers", label: "Oferty", component: AdminOffers },
  { id: "audit", label: "Dziennik", component: AdminAudit },
];

function AdminPage() {
  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const ActiveComponent =
    TABS.find((tab) => tab.id === activeTab)?.component ?? AdminOverview;

  return (
    <>
      <Header />
      <main className="mt-16 flex min-h-[80vh] w-full flex-grow flex-col items-center p-8">
        <div className="w-full max-w-7xl">
          <h1 className="mb-2 text-3xl font-bold text-blue-950">
            Panel administratora
          </h1>
          <p className="mb-6 text-gray-600">
            Zarządzaj scraperem, użytkownikami i danymi aplikacji.
          </p>

          <div className="mb-6 flex flex-wrap gap-2">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white"
                    : "bg-white text-blue-950 hover:bg-blue-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <ActiveComponent />
        </div>
      </main>
      <Footer />
    </>
  );
}

export default AdminPage;
