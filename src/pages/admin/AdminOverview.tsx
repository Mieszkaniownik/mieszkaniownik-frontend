import { AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { useEffect, useState } from "react";

import { getAdminOverview } from "../../api/admin";
import type { AdminOverviewData } from "../../api/admin";
import Loading from "../../components/Loading";

interface StatusBadgeProps {
  ok: boolean;
  labelOk: string;
  labelError: string;
}

function StatusBadge({ ok, labelOk, labelError }: StatusBadgeProps) {
  return ok ? (
    <span className="flex items-center gap-2 font-semibold text-green-700">
      <CheckCircle2 className="h-5 w-5" /> {labelOk}
    </span>
  ) : (
    <span className="flex items-center gap-2 font-semibold text-red-700">
      <XCircle className="h-5 w-5" /> {labelError}
    </span>
  );
}

interface StatCardProps {
  label: string;
  value: number;
}

function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="bg-white p-5 shadow">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-blue-950">{value}</p>
    </div>
  );
}

function AdminOverview() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAdminOverview()
      .then(setData)
      .catch((error_: unknown) => {
        setError(
          error_ instanceof Error
            ? error_.message
            : "Nie udało się pobrać danych",
        );
      });
  }, []);

  if (error) {
    return (
      <p className="flex items-center gap-2 text-red-700">
        <AlertCircle className="h-5 w-5" /> {error}
      </p>
    );
  }

  if (!data) {
    return <Loading />;
  }

  const database = data.database;
  const scraper = data.scraper;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <StatCard label="Użytkownicy" value={database.users} />
        <StatCard label="Oferty" value={database.offers} />
        <StatCard label="Alerty" value={database.alerts} />
        <StatCard label="Dopasowania" value={database.matches} />
        <StatCard label="Powiadomienia" value={database.notifications} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="bg-white p-6 shadow">
          <h2 className="mb-4 text-lg font-bold text-blue-950">Usługi</h2>
          <ul className="flex flex-col gap-3">
            <li className="flex items-center justify-between">
              <span>Baza danych</span>
              <StatusBadge ok labelOk="OK" labelError="Błąd" />
            </li>
            <li className="flex items-center justify-between">
              <span>Redis</span>
              <StatusBadge
                ok={data.redis.ok}
                labelOk={`OK (${data.redis.latencyMs ?? 0} ms)`}
                labelError="Błąd"
              />
            </li>
            <li className="flex items-center justify-between">
              <span>E-mail (SMTP)</span>
              <StatusBadge
                ok={data.email.transporterReady}
                labelOk="Gotowy"
                labelError="Nieaktywny"
              />
            </li>
            <li className="flex items-center justify-between">
              <span>Gmail OAuth</span>
              <span className="text-sm text-gray-600">
                {data.email.oauthConfigured
                  ? data.email.oauthTokenValid
                    ? "Token ważny"
                    : "Token nieważny"
                  : "Nie skonfigurowano"}
              </span>
            </li>
            <li className="flex items-center justify-between">
              <span>Discord</span>
              <StatusBadge
                ok={data.discord.connected}
                labelOk="Połączony"
                labelError="Rozłączony"
              />
            </li>
          </ul>
        </div>

        <div className="bg-white p-6 shadow">
          <h2 className="mb-4 text-lg font-bold text-blue-950">Scraper</h2>
          <ul className="flex flex-col gap-3 text-sm">
            <li className="flex items-center justify-between">
              <span>Włączony</span>
              <StatusBadge
                ok={scraper.enabled}
                labelOk="Tak"
                labelError="Nie"
              />
            </li>
            <li className="flex items-center justify-between">
              <span>Trwa uruchomienie</span>
              <span>{scraper.running ? "Tak" : "Nie"}</span>
            </li>
            <li className="flex items-center justify-between">
              <span>Ostatnie uruchomienie</span>
              <span>
                {scraper.lastRunAt
                  ? new Date(scraper.lastRunAt).toLocaleString("pl-PL")
                  : "brak"}
              </span>
            </li>
            <li className="flex items-center justify-between">
              <span>Ostatni status</span>
              <span>{scraper.lastStatus ?? "brak"}</span>
            </li>
            {scraper.lastError ? (
              <li className="bg-red-50 p-3 text-red-700">
                {scraper.lastError}
              </li>
            ) : null}
          </ul>
        </div>

        <div className="bg-white p-6 shadow">
          <h2 className="mb-4 text-lg font-bold text-blue-950">
            Użytkownicy według roli
          </h2>
          <ul className="flex flex-col gap-2">
            {Object.entries(data.users).map(([role, count]) => (
              <li key={role} className="flex justify-between">
                <span>{role}</span>
                <span className="font-semibold">{count}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white p-6 shadow">
          <h2 className="mb-4 text-lg font-bold text-blue-950">
            Alerty według statusu
          </h2>
          <ul className="flex flex-col gap-2">
            {Object.entries(data.alerts).map(([status, count]) => (
              <li key={status} className="flex justify-between">
                <span>{status}</span>
                <span className="font-semibold">{count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default AdminOverview;
