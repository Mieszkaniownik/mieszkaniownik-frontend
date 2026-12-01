import { AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";

import { getAdminAudit } from "../../api/admin";
import type { AdminAuditEntry } from "../../api/admin";
import Loading from "../../components/Loading";

function AdminAudit() {
  const [entries, setEntries] = useState<AdminAuditEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAdminAudit(200)
      .then(setEntries)
      .catch((error_: unknown) => {
        setError(
          error_ instanceof Error
            ? error_.message
            : "Nie udało się pobrać logów",
        );
      });
  }, []);

  if (!entries) {
    return error ? (
      <p className="flex items-center gap-2 text-red-700">
        <AlertCircle className="h-5 w-5" /> {error}
      </p>
    ) : (
      <Loading />
    );
  }

  return (
    <div className="overflow-x-auto bg-white p-4 shadow">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b text-gray-600">
            <th className="py-2">Data</th>
            <th className="py-2">Administrator</th>
            <th className="py-2">Akcja</th>
            <th className="py-2">Szczegóły</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id} className="border-b last:border-0">
              <td className="py-2">
                {new Date(entry.createdAt).toLocaleString("pl-PL")}
              </td>
              <td className="py-2">{entry.actorEmail}</td>
              <td className="py-2 font-medium">{entry.action}</td>
              <td className="py-2 text-xs text-gray-600">
                {entry.payload ? JSON.stringify(entry.payload) : "-"}
              </td>
            </tr>
          ))}
          {entries.length === 0 ? (
            <tr>
              <td className="py-4 text-gray-600" colSpan={4}>
                Brak wpisów.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}

export default AdminAudit;
