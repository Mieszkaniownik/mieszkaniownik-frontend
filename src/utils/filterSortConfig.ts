export interface SortOption {
  value: string;
  label: string;
}

export const ALERT_SORT_OPTIONS: SortOption[] = [
  { value: "newest", label: "Najnowsze" },
  { value: "oldest", label: "Najstarsze" },
  { value: "matches", label: "Najwięcej dopasowań" },
  { value: "name", label: "Nazwa (A-Z)" },
];

export const ALERT_STATUS_OPTIONS: SortOption[] = [
  { value: "ALL", label: "Wszystkie" },
  { value: "ACTIVE", label: "Aktywne" },
  { value: "PAUSED", label: "Wstrzymane" },
];

export const MATCH_SORT_OPTIONS: SortOption[] = [
  { value: "newest", label: "Najnowsze" },
  { value: "oldest", label: "Najstarsze" },
  { value: "price-low", label: "Cena: Rosnąco" },
  { value: "price-high", label: "Cena: Malejąco" },
  { value: "footage-low", label: "Metraż: Rosnąco" },
  { value: "footage-high", label: "Metraż: Malejąco" },
  { value: "score-high", label: "Dopasowanie: Najlepsze" },
  { value: "score-low", label: "Dopasowanie: Najgorsze" },
];

export const DEFAULT_SORT: Record<string, string> = {
  ALERTS: "newest",
  MATCHES: "newest",
};

export const DEFAULT_FILTER: Record<string, string> = {
  STATUS: "ALL",
  CITY: "ALL",
  ALERT: "all",
};

export const buildQueryParams = (filters: Record<string, unknown>): string => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== "ALL" &&
      value !== "all" &&
      value !== ""
    ) {
      params.append(key, String(value));
    }
  });

  return params.toString();
};

export const getStatusLabel = (status: string): string => {
  const option = ALERT_STATUS_OPTIONS.find((opt) => opt.value === status);
  return option ? option.label : status;
};

export const getSortLabel = (
  sortValue: string,
  type: "alerts" | "matches" = "alerts",
): string => {
  const options = type === "alerts" ? ALERT_SORT_OPTIONS : MATCH_SORT_OPTIONS;
  const option = options.find((opt) => opt.value === sortValue);
  return option ? option.label : sortValue;
};
