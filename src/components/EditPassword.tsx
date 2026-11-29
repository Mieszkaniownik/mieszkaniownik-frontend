import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import { editUser } from "../api/api";
import useUser from "../context/UserContext/useUser";
import Button from "./Button";
import Loading from "./Loading";
import PasswordField from "./PasswordField";

interface PasswordFormState {
  currentPassword: string;
  password: string;
  repeatPassword: string;
}

function EditPassword() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { user, logout } = useUser();
  const [passwordError, setPasswordError] = useState(false);
  const [formData, setFormData] = useState<PasswordFormState>({
    currentPassword: "",
    password: "",
    repeatPassword: "",
  });

  useEffect(() => {
    if (!user && !window.sessionStorage.getItem("mieszkaniownik:token")) {
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    setFormData({
      currentPassword: "",
      password: "",
      repeatPassword: "",
    });
  }, [user]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (passwordError || !user) {
      return;
    }

    setLoading(true);

    const saveOk = await editUser(
      {
        currentPassword: formData.currentPassword,
        password: formData.password,
      },
      user.email,
    );
    if (saveOk) {
      logout();
    }

    setLoading(false);
  }

  if (!user && window.sessionStorage.getItem("mieszkaniownik:token")) {
    return (
      <main className="flex flex-1 items-center justify-center">
        <Loading />
      </main>
    );
  }

  return (
    <main className="mt-16 flex w-full flex-1 flex-col items-center justify-center p-5">
      <div className="flex h-auto w-full max-w-md flex-col items-center justify-center gap-1 p-4">
        <div className="flex w-full flex-col gap-4 border border-gray-200 p-4 shadow-sm">
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold text-blue-950">
              Zmiana hasła
            </h1>
            <p className="text-sm text-gray-500">Edytuj swoje hasło do konta</p>
          </div>

          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-1">
              <label
                htmlFor="currentPassword"
                className="font-medium text-blue-950"
              >
                Obecne hasło:
              </label>
              <PasswordField
                id="currentPassword"
                name="currentPassword"
                placeholder="Podaj obecne hasło"
                autoComplete="current-password"
                value={formData.currentPassword}
                onChange={handleChange}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="password" className="font-medium text-blue-950">
                Nowe hasło:
              </label>
              <PasswordField
                error={passwordError}
                value={formData.password}
                onChange={(event) => {
                  setPasswordError(
                    formData.repeatPassword !== event.target.value,
                  );
                  handleChange(event);
                }}
                minLength={12}
                autoComplete="new-password"
              />
              <p className="text-xs text-gray-500">
                Min. 12 znaków, wielka litera, cyfra i znak specjalny.
              </p>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="repeatPassword"
                className="font-medium text-blue-950"
              >
                Powtórz nowe hasło:
              </label>
              <PasswordField
                id="repeatPassword"
                name="repeatPassword"
                placeholder="Powtórz hasło"
                onChange={(event) => {
                  setPasswordError(formData.password !== event.target.value);
                  handleChange(event);
                }}
                value={formData.repeatPassword}
                error={passwordError}
                minLength={12}
                autoComplete="new-password"
              />
            </div>

            <div className="flex flex-row gap-1">
              <Button
                type="submit"
                loading={loading}
                className="w-full cursor-pointer"
              >
                Zapisz zmiany hasła
              </Button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}

export default EditPassword;
