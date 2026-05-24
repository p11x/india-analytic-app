import { EconomicDataset } from '../data/types';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validate an EconomicDataset for completeness and correctness.
 * Checks include required fields, non-null values, year ranges, and data integrity.
 */
export function validateDataset(dataset: EconomicDataset): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Top-level presence
  if (!dataset.countries || dataset.countries.length === 0) {
    errors.push('Dataset missing countries list');
  }
  if (!dataset.indicators || dataset.indicators.length === 0) {
    errors.push('Dataset missing indicators list');
  }
  if (!dataset.data || dataset.data.length === 0) {
    errors.push('Dataset has no data points');
  }

  // Time range validation
  if (dataset.timeRange) {
    const { startYear, endYear, interval } = dataset.timeRange;
    if (typeof startYear !== 'number' || typeof endYear !== 'number') {
      errors.push('Time range must have numeric startYear and endYear');
    } else if (startYear >= endYear) {
      errors.push('Time range startYear must be less than endYear');
    }
    if (interval !== 5) {
      warnings.push(`Expected 5-year intervals but found ${interval}`);
    }
  }

  // Country codes validation
  const validCountryCodes = new Set(['IND', 'USA', 'CHN', 'DEU', 'JPN', 'GBR']);
  const countryIds: string[] = [];
  if (dataset.countries) {
    for (const country of dataset.countries) {
      if (!country.code || !validCountryCodes.has(country.code)) {
        errors.push(`Invalid or missing country code: ${country.code}`);
      }
      if (countryIds.includes(country.id)) {
        errors.push(`Duplicate country id: ${country.id}`);
      }
      countryIds.push(country.id);
    }
  }

  // Indicator validation
  const indicatorIds: string[] = [];
  if (dataset.indicators) {
    for (const ind of dataset.indicators) {
      if (!ind.id) {
        errors.push('Indicator missing id');
      } else if (indicatorIds.includes(ind.id)) {
        errors.push(`Duplicate indicator id: ${ind.id}`);
      }
      if (!ind.unit) {
        warnings.push(`Indicator ${ind.id} missing unit definition`);
      }
    }
  }

  // Data point validation
  if (dataset.data) {
    let nullValueCount = 0;
    for (const point of dataset.data) {
      if (point.value === null || point.value === undefined) {
        nullValueCount++;
        errors.push(`Null/missing value for ${point.countryCode}::${point.indicatorId}::${point.year}`);
      }
      if (typeof point.year !== 'number' || point.year < 1900 || point.year > 2100) {
        warnings.push(`Suspicious year ${point.year} in data point`);
      }
    }
    if (nullValueCount > 0) {
      errors.push(`${nullValueCount} data points have null values`);
    }

    // Cross-check: ensure each country/indicator pair has data for all expected years?
    // (Skipped for performance; can be added if needed)
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Run validation on startup and log results
 */
export function runValidationAndLog(dataset: EconomicDataset): void {
  const result = validateDataset(dataset);
  if (result.errors.length > 0) {
    console.error('[DataValidator] Dataset validation FAILED');
    result.errors.forEach(err => console.error(`  ✖ ${err}`));
  }
  if (result.warnings.length > 0) {
    console.warn('[DataValidator] Dataset validation warnings:');
    result.warnings.forEach(warn => console.warn(`  ⚠ ${warn}`));
  }
  if (result.valid) {
    console.info('[DataValidator] Dataset validation passed');
  }
}
