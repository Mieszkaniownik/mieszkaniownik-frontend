import { AlertCircle, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { getAdminUsers, updateUserRole } from "../../api/admin";
import type { AdminUsersPage } from "../../api/admin";
import Button from "../../components/Button";
import Loading from "../../components/Loading";

const PAGE_SIZE = 20;

function AdminUsers() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminUsersPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyEmail, setBusyEmail] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const result = await getAdminUsers(query, page, PAGE_SIZE);
      setData(result);
      setError(null);
    } catch (error_: unknown) {
      setError(
        error_ instanceof Error
          ? error_.message
          : "Nie udało się pobrać użytkowników",
      );
    }
  }, [query, page]);

  useEffect(() => {
    void load();
  }, [load]);

  async function changeRole(email: string, role: string) {
    if (
      !window.confirm(
        `Zmienić rolę użytkownika ${email} na ${role}? Zmiana działa natychmiast.`,
      )
    ) {
      return;
    }
    setBusyEmail(email);
    try {
      await updateUserRole(email, role);
      await load();
    } catch (error_: unknown) {
      setError(
        error_ instanceof Error ? error_.message : "Nie udało się zmienić roli",
      );
    } finally {
      setBusyEmail(null);
    }
  }

  const pages = data ? Math.max(Math.ceil(data.total / PAGE_SIZE), 1) : 1;

  return (
    <div className="flex flex-col gap-4">
      {error ? (
        <p className="flex items-center gap-2 bg-red-50 p-3 text-red-700">
          <AlertCircle className="h-5 w-5" /> {error}
        </p>
      ) : null}

      <form
        className="flex gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setQuery(search);
        }}
      >
        <div className="flex flex-1 items-center gap-2 bg-white px-4 py-2 shadow">
          <Search className="h-5 w-5 text-gray-400" />
          <input
            className="w-full outline-none"
            placeholder="Szukaj po e-mailu, nazwie lub mieście"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Button type="submit">Szukaj</Button>
      </form>

      {!data ? (
        <Loading />
      ) : (
        <div className="overflow-x-auto bg-white p-4 shadow">
          <p className="mb-3 text-sm text-gray-600">
            Znaleziono {data.total} użytkowników
          </p>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-gray-600">
                <th className="py-2">E-mail</th>
                <th className="py-2">Nick</th>
                <th className="py-2">Aktywny</th>
                <th className="py-2">Rola</th>
              </tr>
            </thead>
            <tbody>
              {data.users.map((user) => (
                <tr key={user.id} className="border-b last:border-0">
                  <td className="py-2">{user.email}</td>
                  <td className="py-2">{user.username ?? "-"}</td>
                  <td className="py-2">{user.active ? "tak" : "nie"}</td>
                  <td className="py-2">
                    <select
                      className="border border-gray-300 px-2 py-1"
                      value={user.role}
                      disabled={busyEmail === user.email}
                      onChange={(event) =>
                        void changeRole(user.email, event.target.value)
                      }
                    >
                      <option value="USER">USER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 flex items-center justify-between">
            <Button
              variant="ghost"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              Poprzednia
            </Button>
            <span className="text-sm text-gray-600">
              Strona {page} z {pages}
            </span>
            <Button
              variant="ghost"
              disabled={page >= pages}
              onClick={() => setPage((current) => current + 1)}
            >
              Następna
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
