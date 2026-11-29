import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import { editUser, getUserData } from "../api/api";
import useUser from "../context/UserContext/useUser";
import Button from "./Button";
import DeleteAccount from "./DeleteAccount";
import Loading from "./Loading";

type ProfileForm = Record<string, string>;

function UserProfile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { user, login } = useUser();
  const [formData, setFormData] = useState<ProfileForm>({});

  useEffect(() => {
    if (!user && !window.sessionStorage.getItem("mieszkaniownik:token")) {
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    setFormData({
      email: user?.email ?? "",
      username: user?.username ?? "",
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
    if (!user) {
      return;
    }

    setLoading(true);

    const userRecord = user as unknown as Record<string, unknown>;
    const resBody: Record<string, string> = {};

    for (const [key, value] of Object.entries(formData)) {
      if (value !== "" && value !== userRecord[key]) {
        resBody[key] = value;
      }
    }

    if (Object.keys(resBody).length === 0) {
      alert("Brak zmian do zapisania");
      setLoading(false);
      return;
    }

    const saveOk = await editUser(resBody, user.email);
    if (saveOk) {
      const freshUser = await getUserData();
      if (freshUser) {
        login(freshUser);
      }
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

  if (!user) {
    return null;
  }

  return (
    <main className="mt-16 flex w-full flex-1 flex-col items-center justify-center p-5">
      <div className="flex h-auto w-full max-w-md flex-col items-center justify-center gap-1 p-4">
        <div className="flex w-full flex-col gap-4 border border-gray-200 p-4 shadow-sm">
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold text-blue-950">Twoje konto</h1>
            <p className="text-sm text-gray-500">
              Przeglądaj i edytuj swoje dane
            </p>
          </div>

          <form
            id="profile-form"
            className="flex flex-col gap-4"
            onSubmit={(event) => void handleSubmit(event)}
          >
            <div className="flex flex-col gap-1">
              <label htmlFor="email" className="font-medium text-blue-950">
                Email:
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                readOnly={true}
                className="w-full border-1 border-solid border-gray-300 bg-gray-50 p-2 text-gray-600"
                required={true}
                placeholder="email@example.com"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="username" className="font-medium text-blue-950">
                Nick:
              </label>
              <input
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                type="text"
                className="w-full border-1 border-solid border-gray-300 p-2"
                required={true}
                placeholder="Wybierz nick"
              />
            </div>

            <Button
              type="submit"
              loading={loading}
              className="w-full cursor-pointer"
            >
              Zapisz zmiany
            </Button>
          </form>

          <DeleteAccount />

          <p className="w-full text-right text-sm text-gray-500">
            Konto utworzone:{" "}
            <time dateTime={user.createdAt}>
              {new Date(user.createdAt).toLocaleDateString("pl-PL")}
            </time>
          </p>
        </div>
      </div>
    </main>
  );
}

export default UserProfile;
