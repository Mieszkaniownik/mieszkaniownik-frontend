import { AlertCircle, ExternalLink, RefreshCw, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { deleteAllOffers, deleteOffer, getOffers } from "../../api/admin";
import type { AdminOffer, AdminOffersPage } from "../../api/admin";
import Button from "../../components/Button";
import Loading from "../../components/Loading";

const PAGE_SIZE = 50;

function AdminOffers() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminOffersPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [deletingAll, setDeletingAll] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await getOffers(page, PAGE_SIZE));
      setError(null);
    } catch (error_: unknown) {
      setError(
        error_ instanceof Error ? error_.message : "Nie udało się pobrać ofert",
      );
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  async function remove(offer: AdminOffer) {
    if (!window.confirm(`Usunąć ofertę "${offer.title}"?`)) {
      return;
    }
    setBusyId(offer.id);
    try {
      await deleteOffer(offer.id);
      await load();
    } catch (error_: unknown) {
      setError(
        error_ instanceof Error
          ? error_.message
          : "Nie udało się usunąć oferty",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function removeAll() {
    if (
      !window.confirm(
        `Usunąć WSZYSTKIE oferty (${data?.total ?? 0}) razem z dopasowaniami? Tej operacji nie można cofnąć. Jeśli scraper jest włączony, przy następnym przebiegu pobierze oferty od nowa i wyśle powiadomienia.`,
      )
    ) {
      return;
    }
    setDeletingAll(true);
    setError(null);
    try {
      await deleteAllOffers();
      await load();
    } catch (error_: unknown) {
      setError(
        error_ instanceof Error
          ? error_.message
          : "Nie udało się usunąć ofert",
      );
    } finally {
      setDeletingAll(false);
    }
  }

  const pages = data ? Math.max(Math.ceil(data.total / PAGE_SIZE), 1) : 1;

  if (!data) {
    return error ? (
      <p className="flex items-center gap-2 text-red-700">
        <AlertCircle className="h-5 w-5" /> {error}
      </p>
    ) : (
      <Loading />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {error ? (
        <p className="flex items-center gap-2 bg-red-50 p-3 text-red-700">
          <AlertCircle className="h-5 w-5" /> {error}
        </p>
      ) : null}

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">Ofert w bazie: {data.total}</p>
        <div className="flex gap-3">
          <Button variant="ghost" onClick={() => void load()}>
            <RefreshCw size={18} /> Odśwież
          </Button>
          <Button
            variant="danger"
            loading={deletingAll}
            disabled={data.total === 0}
            onClick={() => void removeAll()}
          >
            <Trash2 size={18} /> Usuń wszystkie oferty
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto bg-white p-4 shadow">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-gray-600">
              <th className="py-2">ID</th>
              <th className="py-2">Tytuł</th>
              <th className="py-2">Miasto</th>
              <th className="py-2">Cena</th>
              <th className="py-2">Link</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {data.offers.map((offer) => (
              <tr key={offer.id} className="border-b last:border-0">
                <td className="py-2">{offer.id}</td>
                <td className="max-w-80 truncate py-2">{offer.title}</td>
                <td className="py-2">{offer.city}</td>
                <td className="py-2">
                  {Number(offer.price).toLocaleString("pl-PL")} zł
                </td>
                <td className="py-2">
                  <a
                    href={offer.link}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-blue-700 hover:underline"
                  >
                    Otwórz <ExternalLink className="h-4 w-4" />
                  </a>
                </td>
                <td className="py-2 text-right">
                  <Button
                    variant="danger"
                    loading={busyId === offer.id}
                    onClick={() => void remove(offer)}
                    className="!px-3 !py-2"
                  >
                    <Trash2 size={16} />
                  </Button>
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
    </div>
  );
}

export default AdminOffers;
