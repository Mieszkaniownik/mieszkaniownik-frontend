import { useState } from "react";
import type { FormEvent } from "react";

import { ApiError, deleteAccount } from "../api/api";
import useUser from "../context/UserContext/useUser";
import Button from "./Button";

function DeleteAccount() {
  const { logout } = useUser();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await deleteAccount(password === "" ? undefined : password);
      logout();
    } catch (error_: unknown) {
      if (error_ instanceof ApiError && error_.status === 401) {
        setError("Nieprawidłowe hasło.");
      } else if (error_ instanceof ApiError && error_.status === 403) {
        setError(
          "Nie można usunąć konta ostatniego administratora. Najpierw nadaj uprawnienia komuś innemu.",
        );
      } else {
        setError("Nie udało się usunąć konta. Spróbuj ponownie później.");
      }
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <div className="flex flex-col gap-1 border-t border-gray-200 pt-4">
        <h2 className="font-medium text-blue-950">Usuń konto</h2>
        <p className="text-sm text-gray-500">
          Usuwa konto razem z alertami, dopasowaniami i powiadomieniami. Tej
          operacji nie można cofnąć.
        </p>
        <Button
          variant="danger"
          type="button"
          className="mt-2 w-full cursor-pointer"
          onClick={() => setOpen(true)}
        >
          Usuń moje konto
        </Button>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-3 border-t border-gray-200 pt-4"
      onSubmit={(event) => void handleSubmit(event)}
    >
      <h2 className="font-medium text-red-700">Potwierdź usunięcie konta</h2>
      <label htmlFor="delete-password" className="text-sm text-gray-600">
        Podaj hasło do konta (jeśli logujesz się przez Google lub Discord, zostaw
        puste):
      </label>
      <input
        id="delete-password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        className="w-full border-1 border-solid border-gray-300 p-2"
      />
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <div className="flex flex-row gap-1">
        <Button
          type="button"
          variant="secondary"
          className="w-full cursor-pointer"
          disabled={busy}
          onClick={() => {
            setOpen(false);
            setPassword("");
            setError(null);
          }}
        >
          Anuluj
        </Button>
        <Button
          type="submit"
          variant="danger"
          loading={busy}
          className="w-full cursor-pointer"
        >
          Usuń na stałe
        </Button>
      </div>
    </form>
  );
}

export default DeleteAccount;
