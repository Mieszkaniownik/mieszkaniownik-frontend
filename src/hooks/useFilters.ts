import { useCallback, useState } from "react";

type Filters = Record<string, string>;

interface FilterConfig {
  label: string;
  getDisplayValue?: (value: string) => string;
}

interface ActiveFilter {
  key: string;
  label: string;
  displayValue: string;
}

function useFilters(
  initialState: Filters = {},
  onFilterChange?: (filters: Filters) => void,
) {
  const [filters, setFilters] = useState<Filters>(initialState);
  const [showFilters, setShowFilters] = useState(false);

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const newFilters = { ...filters, [key]: value };
      setFilters(newFilters);
      onFilterChange?.(newFilters);
    },
    [filters, onFilterChange],
  );

  const clearFilter = useCallback(
    (key: string) => {
      const newFilters = { ...filters };
      if (initialState[key] !== undefined) {
        newFilters[key] = initialState[key];
      } else {
        delete newFilters[key];
      }
      setFilters(newFilters);
      onFilterChange?.(newFilters);
    },
    [filters, initialState, onFilterChange],
  );

  const clearAllFilters = useCallback(() => {
    setFilters(initialState);
    onFilterChange?.(initialState);
  }, [initialState, onFilterChange]);

  const toggleShowFilters = useCallback(() => {
    setShowFilters((prev) => !prev);
  }, []);

  const getActiveFilters = useCallback(
    (filterConfig: Record<string, FilterConfig>): ActiveFilter[] => {
      const active: ActiveFilter[] = [];

      Object.entries(filters).forEach(([key, value]) => {
        const config = filterConfig[key];
        if (
          config !== undefined &&
          value !== "" &&
          value !== "ALL" &&
          value !== "all"
        ) {
          active.push({
            key,
            label: config.label,
            displayValue: config.getDisplayValue
              ? config.getDisplayValue(value)
              : value,
          });
        }
      });

      return active;
    },
    [filters],
  );

  return {
    filters,
    showFilters,
    updateFilter,
    clearFilter,
    clearAllFilters,
    toggleShowFilters,
    getActiveFilters,
  };
}

export default useFilters;
