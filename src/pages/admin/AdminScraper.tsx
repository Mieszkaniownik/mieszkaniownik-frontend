import { AlertCircle, Play, RefreshCw, Square } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import {
  clearOtodomAuth,
  getOtodomAuthStatus,
  getScraperStatus,
  importOtodomCookies,
  refreshOtodomAuth,
  runScraperOnce,
  startScraper,
  stopScraper,
} from "../../api/admin";
import type { OtodomAuthStatus, ScraperStatus } from "../../api/admin";
import Button from "../../components/Button";
import Loading from "../../components/Loading";

function AdminScraper() {
  const [status, setStatus] = useState<ScraperStatus | null>(null);
  const [otodom, setOtodom] = useState<OtodomAuthStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [cookieText, setCookieText] = useState("");
  const [importNotice, setImportNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [scraperStatus, otodomStatus] = await Promise.all([
        getScraperStatus(),
        getOtodomAuthStatus(),
      ]);
      setStatus(scraperStatus);
      setOtodom(otodomStatus);
      setError(null);
    } catch (error_: unknown) {
      setError(
        error_ instanceof Error
          ? error_.message
          : "Nie udało się pobrać statusu",
      );
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function action(fn: () => Promise<unknown>, confirmation?: string) {
    if (confirmation !== undefined && !window.confirm(confirmation)) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await fn();
      await load();
    } catch (error_: unknown) {
      setError(
        error_ instanceof Error ? error_.message : "Operacja nie powiodła się",
      );
    } finally {
      setBusy(false);
    }
  }

  async function importCookies() {
    const text = cookieText.trim();
    if (text === "") {
      return;
    }
    setImportNotice(null);
    await action(async () => {
      const result = await importOtodomCookies(text);
      setCookieText("");
      setImportNotice(
        `${result.message} (ciasteczka: ${result.cookieCount}, ważne do ${new Date(result.expiresAt).toLocaleString("pl-PL")})`,
      );
    });
  }

  if (!status) {
    return error ? (
      <p className="flex items-center gap-2 text-red-700">
        <AlertCircle className="h-5 w-5" /> {error}
      </p>
    ) : (
      <Loading />
    );
  }

  const state = status.state;

  return (
    <div className="flex flex-col gap-6">
      {error ? (
        <p className="flex items-center gap-2 bg-red-50 p-3 text-red-700">
          <AlertCircle className="h-5 w-5" /> {error}
        </p>
      ) : null}

      <div className="bg-white p-6 shadow">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-blue-950">Sterowanie</h2>
            <p className="text-sm text-gray-600">
              Scraper jest obecnie{" "}
              <span
                className={
                  state.enabled
                    ? "font-semibold text-green-700"
                    : "font-semibold text-red-700"
                }
              >
                {state.enabled ? "włączony" : "wyłączony"}
              </span>
              {status.running ? " i trwa uruchomienie" : ""}.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {state.enabled ? (
              <Button
                variant="danger"
                loading={busy}
                onClick={() => void action(stopScraper, "Wyłączyć scraper?")}
              >
                <Square size={18} /> Wyłącz
              </Button>
            ) : (
              <Button
                loading={busy}
                onClick={() => void action(startScraper, "Włączyć scraper?")}
              >
                <Play size={18} /> Włącz
              </Button>
            )}
            <Button
              variant="secondary"
              loading={busy}
              disabled={!state.enabled || status.running}
              onClick={() =>
                void action(runScraperOnce, "Uruchomić scraper teraz?")
              }
            >
              Uruchom raz
            </Button>
            <Button variant="ghost" onClick={() => void load()} disabled={busy}>
              <RefreshCw size={18} /> Odśwież
            </Button>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
          <div className="flex justify-between border-b pb-2">
            <dt className="text-gray-600">Ostatnie uruchomienie</dt>
            <dd>
              {state.lastRunAt
                ? new Date(state.lastRunAt).toLocaleString("pl-PL")
                : "brak"}
            </dd>
          </div>
          <div className="flex justify-between border-b pb-2">
            <dt className="text-gray-600">Ostatnie zakończenie</dt>
            <dd>
              {state.lastFinishedAt
                ? new Date(state.lastFinishedAt).toLocaleString("pl-PL")
                : "brak"}
            </dd>
          </div>
          <div className="flex justify-between border-b pb-2">
            <dt className="text-gray-600">Ostatni status</dt>
            <dd>{state.lastStatus ?? "brak"}</dd>
          </div>
          <div className="flex justify-between border-b pb-2">
            <dt className="text-gray-600">Czas trwania</dt>
            <dd>
              {state.lastDurationMs === undefined
                ? "brak"
                : `${Math.round(state.lastDurationMs / 1000)} s`}
            </dd>
          </div>
        </dl>

        {state.lastError ? (
          <p className="mt-4 bg-red-50 p-3 text-sm text-red-700">
            {state.lastError}
          </p>
        ) : null}
      </div>

      <div className="bg-white p-6 shadow">
        <h2 className="mb-4 text-lg font-bold text-blue-950">Kolejki</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-gray-600">
                <th className="py-2">Kolejka</th>
                <th className="py-2">Oczekujące</th>
                <th className="py-2">Aktywne</th>
                <th className="py-2">Zakończone</th>
                <th className="py-2">Błędy</th>
                <th className="py-2">Wstrzymane</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(status.queues).map(([name, counts]) => (
                <tr key={name} className="border-b last:border-0">
                  <td className="py-2 font-medium">{name}</td>
                  <td className="py-2">{counts.waiting ?? 0}</td>
                  <td className="py-2">{counts.active ?? 0}</td>
                  <td className="py-2">{counts.completed ?? 0}</td>
                  <td className="py-2">{counts.failed ?? 0}</td>
                  <td className="py-2">{counts.paused ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white p-6 shadow">
        <h2 className="mb-4 text-lg font-bold text-blue-950">
          Otodom – logowanie
        </h2>
        {otodom ? (
          <div className="flex flex-col gap-3 text-sm">
            <p>
              Skonfigurowane:{" "}
              <strong>{otodom.configured ? "tak" : "nie"}</strong>, zalogowane:{" "}
              <strong>{otodom.authenticated ? "tak" : "nie"}</strong>
              {otodom.cookieCount !== undefined
                ? `, ciasteczka: ${otodom.cookieCount}`
                : ""}
              {otodom.expiresAt !== undefined
                ? `, ważne do ${new Date(otodom.expiresAt).toLocaleString("pl-PL")}`
                : ""}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="secondary"
                loading={busy}
                onClick={() =>
                  void action(
                    refreshOtodomAuth,
                    "Odświeżyć logowanie Otodom? Obecna sesja (także zaimportowana z przeglądarki) zostanie usunięta, a scraper spróbuje zalogować się sam, co zwykle kończy się captchą.",
                  )
                }
              >
                Odśwież logowanie
              </Button>
              <Button
                variant="danger"
                loading={busy}
                onClick={() =>
                  void action(
                    clearOtodomAuth,
                    "Wyczyścić cache logowania Otodom? Usunie to też sesję zaimportowaną z przeglądarki.",
                  )
                }
              >
                Wyczyść cache
              </Button>
            </div>

            <div className="mt-4 flex flex-col gap-2 border-t pt-4">
              <label htmlFor="otodom-cookies" className="font-semibold">
                Import sesji z przeglądarki
              </label>
              <p className="text-gray-600">
                Zaloguj się na otodom.pl w zwykłej przeglądarce, wyeksportuj
                ciasteczka (np. Cookie-Editor → Export → JSON) i wklej je tutaj.
                Zachowywane są tylko ciasteczka otodom.pl.
              </p>
              <textarea
                id="otodom-cookies"
                className="h-32 w-full border p-2 font-mono text-xs"
                placeholder='[{"name": "refresh_token", "value": "…", "domain": ".otodom.pl", …}]'
                value={cookieText}
                onChange={(event) => setCookieText(event.target.value)}
                spellCheck={false}
                autoComplete="off"
              />
              <div>
                <Button
                  loading={busy}
                  disabled={cookieText.trim() === ""}
                  onClick={() => void importCookies()}
                >
                  Importuj ciasteczka
                </Button>
              </div>
              {importNotice ? (
                <p className="bg-green-50 p-3 text-green-800">{importNotice}</p>
              ) : null}
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-600">Brak danych.</p>
        )}
      </div>
    </div>
  );
}

export default AdminScraper;
