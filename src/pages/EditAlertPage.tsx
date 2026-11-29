import { ArrowLeft, CirclePlus, Loader2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { apiGet, apiPatch } from "../api/api";
import Button from "../components/Button";
import Footer from "../components/Footer";
import Header from "../components/Header";
import LocationFields from "../components/LocationFields";
import useUser from "../context/UserContext/useUser";

interface AlertDetail {
  name: string;
  city: string;
  district?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  minFootage?: number | null;
  maxFootage?: number | null;
  minRooms?: number | null;
  maxRooms?: number | null;
  minFloor?: number | null;
  maxFloor?: number | null;
  ownerType?: string | null;
  buildingType?: string | null;
  parkingType?: string | null;
  elevator?: boolean | null;
  furniture?: boolean | null;
  pets?: boolean | null;
  discordWebhook?: string | null;
  notificationMethod?: string | null;
  keywords?: string[] | null;
}

function EditAlertPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useUser();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [existingAlert, setExistingAlert] = useState<AlertDetail | null>(null);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [keywordInput, setKeywordInput] = useState("");

  const fetchAlert = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiGet<AlertDetail>(`/alerts/${String(id)}`);
      setExistingAlert(data);
      if (data.keywords) {
        setKeywords(data.keywords);
      }
    } catch (err) {
      alert("Błąd: Nie udało się pobrać alertu");
      console.error(err);
      navigate("/alerts");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    if (!user && !window.sessionStorage.getItem("mieszkaniownik:token")) {
      navigate("/login", { replace: true });
      return;
    }
    void fetchAlert();
  }, [user, navigate, fetchAlert]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);

    const formData = new FormData(event.currentTarget);
    const getString = (key: string): string =>
      String(formData.get(key) ?? "").trim();
    const getNumber = (key: string): number | undefined => {
      const value = getString(key);
      return value !== "" ? Number.parseFloat(value) : undefined;
    };
    const getInteger = (key: string): number | undefined => {
      const value = getString(key);
      return value !== "" ? Number.parseInt(value, 10) : undefined;
    };

    const alertData: Record<string, unknown> = {
      name: getString("name"),
      city: getString("city"),
      district: getString("district") || undefined,
      minPrice: getNumber("minPrice"),
      maxPrice: getNumber("maxPrice"),
      minFootage: getNumber("minFootage"),
      maxFootage: getNumber("maxFootage"),
      minRooms: getInteger("minRooms"),
      maxRooms: getInteger("maxRooms"),
      minFloor: getInteger("minFloor"),
      maxFloor: getInteger("maxFloor"),
      ownerType: getString("ownerType") || undefined,
      buildingType: getString("buildingType") || undefined,
      parkingType: getString("parkingType") || undefined,
      elevator: getString("elevator") === "true" ? true : undefined,
      furniture: getString("furniture") === "true" ? true : undefined,
      pets: getString("pets") === "true" ? true : undefined,
      keywords: keywords.length > 0 ? keywords : undefined,
      discordWebhook: getString("discordWebhook") || undefined,
      notificationMethod: getString("notificationMethod") || "EMAIL",
    };

    for (const key of Object.keys(alertData)) {
      if (alertData[key] === undefined) {
        delete alertData[key];
      }
    }

    try {
      await apiPatch(`/alerts/${String(id)}`, alertData);
      navigate(`/matches?alert=${String(id)}`);
    } catch (error_: unknown) {
      alert("Błąd: Nie udało się zaktualizować alertu");
      console.error(error_);
    } finally {
      setSaving(false);
    }
  }

  function addKeyword() {
    if (keywordInput.trim() !== "" && !keywords.includes(keywordInput.trim())) {
      setKeywords([...keywords, keywordInput.trim()]);
      setKeywordInput("");
    }
  }

  function removeKeyword(keyword: string) {
    setKeywords(keywords.filter((k) => k !== keyword));
  }

  if (loading) {
    return (
      <>
        <Header />
        {/* Loading State */}
        <main className="mt-16 flex min-h-[80vh] w-full flex-grow flex-col items-center p-8">
          <div className="w-full max-w-4xl">
            <div className="flex h-64 items-center justify-center">
              <Loader2 size={48} className="animate-spin text-blue-600" />
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!existingAlert) {
    return (
      <>
        <Header />
        {/* Error State */}
        <main className="mt-16 flex min-h-[80vh] w-full flex-grow flex-col items-center p-8">
          <div className="w-full max-w-4xl">
            {/* Back Button */}
            <button
              onClick={() => navigate("/alerts")}
              className="mb-6 flex items-center gap-2 text-blue-950 transition hover:text-blue-700"
            >
              <ArrowLeft size={20} />
              Powrót do alertów
            </button>
            <div className="border border-red-400 bg-red-100 px-4 py-3 text-red-700">
              Alert nie został znaleziony
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="mt-16 flex min-h-[80vh] w-full flex-grow flex-col items-center p-8">
        <div className="w-full max-w-4xl">
          {/* Back Button */}
          <button
            onClick={() => navigate(`/alerts`)}
            className="mb-6 flex items-center gap-2 text-blue-950 transition hover:text-blue-700"
          >
            <ArrowLeft size={20} />
            Powrót do alertów
          </button>

          {/* Edit Alert Form */}
          <form
            onSubmit={handleSubmit}
            className="w-full border border-gray-200 bg-white px-4 py-6 shadow-sm md:px-6"
          >
            {/* Form Header */}
            <h1 className="mb-2 text-xl font-bold text-blue-950 md:text-2xl">
              Edytuj alert
            </h1>
            <p className="mb-4 text-sm text-gray-600 md:text-base">
              Zmień parametry swojego alertu
            </p>

            {/* Basic Information */}
            <div className="grid w-full grid-cols-1 gap-4">
              <div className="w-full">
                <label
                  htmlFor="name"
                  className="mb-2 text-sm font-medium text-blue-950"
                >
                  Nazwa alertu*
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  defaultValue={existingAlert.name}
                  className="w-full border border-solid border-gray-300 p-2"
                  placeholder="np. Kawalerka w centrum"
                />
              </div>

              <LocationFields
                defaultCity={existingAlert.city}
                defaultDistrict={existingAlert.district}
              />

              <div>
                <label className="mb-2 text-sm font-medium text-blue-950">
                  Cena (zł)
                </label>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <input
                    type="number"
                    name="minPrice"
                    min="0"
                    step="0.01"
                    defaultValue={existingAlert.minPrice || ""}
                    className="border border-solid border-gray-300 p-2"
                    placeholder="Od"
                  />
                  <input
                    type="number"
                    name="maxPrice"
                    min="0"
                    step="0.01"
                    defaultValue={existingAlert.maxPrice || ""}
                    className="border border-solid border-gray-300 p-2"
                    placeholder="Do"
                  />
                </div>
              </div>

              {/* Property Parameters Section */}
              <div>
                <label className="mb-2 text-sm font-medium text-blue-950">
                  Metraż (m²)
                </label>
                <div className="grid gap-4 md:grid-cols-2">
                  <input
                    type="number"
                    name="minFootage"
                    min="0"
                    step="0.01"
                    defaultValue={existingAlert.minFootage || ""}
                    className="w-full border border-solid border-gray-300 p-2"
                    placeholder="Od"
                  />
                  <input
                    type="number"
                    name="maxFootage"
                    min="0"
                    step="0.01"
                    defaultValue={existingAlert.maxFootage || ""}
                    className="w-full border border-solid border-gray-300 p-2"
                    placeholder="Do"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 text-sm font-medium text-blue-950">
                  Liczba pokoi
                </label>
                <div className="grid gap-4 md:grid-cols-2">
                  <input
                    type="number"
                    name="minRooms"
                    min="1"
                    max="20"
                    defaultValue={existingAlert.minRooms || ""}
                    className="w-full border border-solid border-gray-300 p-2"
                    placeholder="Od"
                  />
                  <input
                    type="number"
                    name="maxRooms"
                    min="1"
                    max="20"
                    defaultValue={existingAlert.maxRooms || ""}
                    className="w-full border border-gray-300 p-3"
                    placeholder="Do"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 text-sm font-medium text-blue-950">
                  Piętro
                </label>
                <div className="grid gap-4 md:grid-cols-2">
                  <input
                    type="number"
                    name="minFloor"
                    min="0"
                    max="50"
                    defaultValue={
                      existingAlert.minFloor !== null &&
                      existingAlert.minFloor !== undefined
                        ? existingAlert.minFloor
                        : ""
                    }
                    className="w-full border border-solid border-gray-300 p-2"
                    placeholder="Od"
                  />
                  <input
                    type="number"
                    name="maxFloor"
                    min="0"
                    max="50"
                    defaultValue={existingAlert.maxFloor || ""}
                    className="w-full border border-solid border-gray-300 p-2"
                    placeholder="Do"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="ownerType"
                  className="mb-2 text-sm font-medium text-blue-950"
                >
                  Typ właściciela
                </label>
                <select
                  id="ownerType"
                  name="ownerType"
                  defaultValue={existingAlert.ownerType || ""}
                  className="w-full border border-solid border-gray-300 p-2"
                >
                  <option value="">Dowolny</option>
                  <option value="PRIVATE">Prywatny</option>
                  <option value="COMPANY">Firma</option>
                  <option value="ALL">Wszystkie</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="buildingType"
                  className="mb-2 text-sm font-medium text-blue-950"
                >
                  Typ budynku
                </label>
                <select
                  id="buildingType"
                  name="buildingType"
                  defaultValue={existingAlert.buildingType || ""}
                  className="w-full border border-solid border-gray-300 p-2"
                >
                  <option value="">Dowolny</option>
                  <option value="BLOCK_OF_FLATS">Blok</option>
                  <option value="TENEMENT">Kamienica</option>
                  <option value="DETACHED">Dom wolnostojący</option>
                  <option value="TERRACED">Szeregowiec</option>
                  <option value="APARTMENT">Apartament</option>
                  <option value="LOFT">Loft</option>
                  <option value="OTHER">Inne</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="parkingType"
                  className="mb-2 text-sm font-medium text-blue-950"
                >
                  Parking
                </label>
                <select
                  id="parkingType"
                  name="parkingType"
                  defaultValue={existingAlert.parkingType || ""}
                  className="w-full border border-solid border-gray-300 p-2"
                >
                  <option value="">Dowolny</option>
                  <option value="NONE">Brak</option>
                  <option value="STREET">Uliczny</option>
                  <option value="SECURED">Strzeżony</option>
                  <option value="GARAGE">Garaż</option>
                </select>
              </div>

              {/* Preferences Section */}
              <div>
                <label className="mb-2 text-sm font-medium text-blue-950">
                  Dodatkowe wymagania
                </label>
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label
                      htmlFor="elevator"
                      className="mb-1 text-sm text-gray-700"
                    >
                      Winda
                    </label>
                    <select
                      id="elevator"
                      name="elevator"
                      defaultValue={
                        existingAlert.elevator === null
                          ? ""
                          : existingAlert.elevator
                            ? "true"
                            : "false"
                      }
                      className="w-full border border-solid border-gray-300 p-2"
                    >
                      <option value="">Dowolne</option>
                      <option value="true">Tak</option>
                      <option value="false">Nie</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="furniture"
                      className="mb-1 text-sm text-gray-700"
                    >
                      Umeblowane
                    </label>
                    <select
                      id="furniture"
                      name="furniture"
                      defaultValue={
                        existingAlert.furniture === null
                          ? ""
                          : existingAlert.furniture
                            ? "true"
                            : "false"
                      }
                      className="w-full border border-solid border-gray-300 p-2"
                    >
                      <option value="">Dowolne</option>
                      <option value="true">Tak</option>
                      <option value="false">Nie</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="pets"
                      className="mb-1 text-sm text-gray-700"
                    >
                      Zwierzęta
                    </label>
                    <select
                      id="pets"
                      name="pets"
                      defaultValue={
                        existingAlert.pets === null
                          ? ""
                          : existingAlert.pets
                            ? "true"
                            : "false"
                      }
                      className="w-full border border-solid border-gray-300 p-2"
                    >
                      <option value="">Dowolne</option>
                      <option value="true">Dozwolone</option>
                      <option value="false">Niedozwolone</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Keywords Section */}
              <div className="flex w-full flex-col">
                <label
                  htmlFor="keywordInput"
                  className="mb-2 text-sm font-medium text-blue-950"
                >
                  Słowa kluczowe
                </label>
                <div className="flex gap-1">
                  <input
                    type="text"
                    id="keywordInput"
                    name="keywordInput"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addKeyword();
                      }
                    }}
                    className="min-w-0 flex-1 border border-solid border-gray-300 p-2"
                    placeholder="np. balkon, blisko metra"
                  />
                  <button
                    type="button"
                    onClick={addKeyword}
                    className="flex-shrink-0 bg-blue-600 px-4 text-white hover:bg-blue-700"
                  >
                    <span className="hidden md:inline">Dodaj</span>
                    <CirclePlus className="md:hidden" size={16} />
                  </button>
                </div>
                {keywords.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {keywords.map((keyword) => (
                      <span
                        key={keyword}
                        className="flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800"
                      >
                        {keyword}
                        <button
                          type="button"
                          onClick={() => removeKeyword(keyword)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <CirclePlus className="rotate-45" size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="notificationMethod"
                  className="mb-2 text-sm font-medium text-blue-950"
                >
                  Sposób powiadamiania
                </label>
                <select
                  id="notificationMethod"
                  name="notificationMethod"
                  defaultValue={existingAlert.notificationMethod || "EMAIL"}
                  className="w-full border border-solid border-gray-300 p-2"
                >
                  <option value="EMAIL">Email</option>
                  <option value="DISCORD">Discord</option>
                  <option value="BOTH">Email i Discord</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="discordWebhook"
                  className="mb-2 text-sm font-medium text-blue-950"
                >
                  Discord Webhook URL (opcjonalnie)
                </label>
                <input
                  type="url"
                  id="discordWebhook"
                  name="discordWebhook"
                  defaultValue={existingAlert.discordWebhook || ""}
                  className="w-full border border-solid border-gray-300 p-2"
                  placeholder="https://discord.com/api/webhooks/..."
                />
              </div>

              {/* Form Actions */}
              <div className="flex gap-4 pt-2">
                <Button type="submit" loading={saving} className="flex-1">
                  Zapisz <span className="hidden sm:inline">zmiany</span>
                </Button>
                <Button
                  type="button"
                  onClick={() => navigate(`/alerts`)}
                  variant="secondary"
                >
                  Anuluj
                </Button>
              </div>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default EditAlertPage;
