import { CountryCode } from './types';

/**
 * Country reference data: display names and brand colors
 */
export const COUNTRY_INFO: Record<CountryCode, { name: string; color: string }> = {
  IND: { name: 'India', color: '#06b6d4' },
  USA: { name: 'United States', color: '#a855f7' },
  CHN: { name: 'China', color: '#ef4444' },
  DEU: { name: 'Germany', color: '#f59e0b' },
  JPN: { name: 'Japan', color: '#10b981' },
  GBR: { name: 'United Kingdom', color: '#8b5cf6' },
};

/**
 * Helper to get country display name from ISO code
 */
export const getCountryName = (code: CountryCode): string => COUNTRY_INFO[code].name;

/**
 * Helper to get brand color for a country
 */
export const getCountryColor = (code: CountryCode): string => COUNTRY_INFO[code].color;

/**
 * Reverse lookup: name -> code
 */
export const getCountryCode = (name: string): CountryCode | undefined => {
  const entry = Object.entries(COUNTRY_INFO).find(([, info]) => info.name === name);
  return entry ? (entry[0] as CountryCode) : undefined;
};
