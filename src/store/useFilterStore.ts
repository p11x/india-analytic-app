import { create } from 'zustand';
import { devtools, persist, createJSONStorage } from 'zustand/middleware';
import type { FilterState as FilterStateType, CountryCode } from '../data/types';

// Re-export the FilterState type from types
export type FilterState = FilterStateType;

export interface FilterStore extends FilterState {
  setSelectedCountries: (countries: CountryCode[]) => void;
  setSelectedIndicators: (indicators: string[]) => void;
  setSelectedYearInterval: (interval: string) => void;
  resetToDefaults: () => void;
}

export const useFilterStore = create<FilterStore>()(
  devtools(
    persist(
      (set) => ({
        // State — store ISO 3166-1 alpha-3 country codes
        selectedCountries: ['IND'],
        selectedIndicators: ['GDP (nominal)', 'Population', 'Inflation Rate'],
        selectedYearInterval: '2026–2030',

        // Actions
        setSelectedCountries: (countries) =>
          set({ selectedCountries: countries }),
        setSelectedIndicators: (indicators) =>
          set({ selectedIndicators: indicators }),
        setSelectedYearInterval: (interval) =>
          set({ selectedYearInterval: interval }),
        resetToDefaults: () =>
          set({
            selectedCountries: ['IND'],
            selectedIndicators: ['GDP (nominal)', 'Population', 'Inflation Rate'],
            selectedYearInterval: '2026–2030',
          }),
      }),
      {
        name: 'india-analytics-filter-store',
        storage: createJSONStorage(() => localStorage),
      }
    ),
    {
      name: 'filter-store',
    }
  )
);
