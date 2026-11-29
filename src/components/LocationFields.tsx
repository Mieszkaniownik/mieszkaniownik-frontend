import { useEffect, useState } from "react";

import { apiGet } from "../api/api";

interface LocationOption {
  name: string;
  offers: number;
}

interface CityLocations extends LocationOption {
  districts: LocationOption[];
}

interface LocationFieldsProps {
  defaultCity?: string;
  defaultDistrict?: string | null;
}

const INPUT_CLASS = "w-full border border-solid border-gray-300 p-2";
const LABEL_CLASS = "mb-2 text-sm font-medium text-blue-950";

function LocationFields({
  defaultCity = "",
  defaultDistrict = "",
}: LocationFieldsProps) {
  const [cities, setCities] = useState<CityLocations[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [city, setCity] = useState(defaultCity);
  const [district, setDistrict] = useState(defaultDistrict ?? "");

  useEffect(() => {
    let cancelled = false;
    apiGet<CityLocations[]>("/offers/locations")
      .then((data) => {
        if (!cancelled) {
          setCities(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (failed) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="city" className={LABEL_CLASS}>
            Miasto*
          </label>
          <input
            type="text"
            id="city"
            name="city"
            required
            defaultValue={defaultCity}
            className={INPUT_CLASS}
            placeholder="np. Wrocław"
          />
        </div>
        <div>
          <label htmlFor="district" className={LABEL_CLASS}>
            Dzielnica
          </label>
          <input
            type="text"
            id="district"
            name="district"
            defaultValue={defaultDistrict ?? ""}
            className={INPUT_CLASS}
            placeholder="np. Stare Miasto"
          />
        </div>
      </div>
    );
  }

  const cityList = cities ?? [];
  const cityNames = new Set(cityList.map((entry) => entry.name));
  const extraCity = city !== "" && !cityNames.has(city) ? city : null;
  const selected = cityList.find((entry) => entry.name === city);
  const districtNames = selected?.districts.map((entry) => entry.name) ?? [];
  const extraDistrict =
    district !== "" && !districtNames.includes(district) ? district : null;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div>
        <label htmlFor="city" className={LABEL_CLASS}>
          Miasto*
        </label>
        <select
          id="city"
          name="city"
          required
          value={city}
          disabled={cities === null}
          onChange={(event) => {
            setCity(event.target.value);
            setDistrict("");
          }}
          className={INPUT_CLASS}
        >
          <option value="">
            {cities === null ? "Wczytywanie…" : "Wybierz miasto"}
          </option>
          {extraCity === null ? null : (
            <option value={extraCity}>{extraCity}</option>
          )}
          {cityList.map((entry) => (
            <option key={entry.name} value={entry.name}>
              {entry.name} ({String(entry.offers)})
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="district" className={LABEL_CLASS}>
          Dzielnica
        </label>
        <select
          id="district"
          name="district"
          value={district}
          disabled={city === ""}
          onChange={(event) => setDistrict(event.target.value)}
          className={INPUT_CLASS}
        >
          <option value="">Wszystkie dzielnice</option>
          {extraDistrict === null ? null : (
            <option value={extraDistrict}>{extraDistrict}</option>
          )}
          {(selected?.districts ?? []).map((entry) => (
            <option key={entry.name} value={entry.name}>
              {entry.name} ({String(entry.offers)})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default LocationFields;
