import React, { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';
import FocusTrap from 'focus-trap-react';
import { useAlertStore, ConditionOperator, SeverityLevel, NotificationChannel, type AlertStore } from '../../store/useAlertStore';
import { CountryCode } from '../../data/types';

// Available indicators (28 total)
const INDICATORS = [
  { id: 'gdpGrowthRate', name: 'GDP Growth Rate', category: 'GDP' },
  { id: 'gdpNominal', name: 'GDP (nominal)', category: 'GDP' },
  { id: 'gdpPerCapita', name: 'GDP per Capita', category: 'GDP' },
  { id: 'ppp', name: 'PPP', category: 'GDP' },
  { id: 'fiscalDeficit', name: 'Fiscal Deficit', category: 'Government' },
  { id: 'governmentDebt', name: 'Government Debt', category: 'Government' },
  { id: 'inflationRate', name: 'Inflation Rate', category: 'Inflation' },
  { id: 'repoRate', name: 'Repo Rate', category: 'Interest Rate' },
  { id: 'currentAccountBalance', name: 'Current Account Balance', category: 'Trade' },
  { id: 'tradeBalance', name: 'Trade Balance', category: 'Trade' },
  { id: 'fdiInflow', name: 'FDI Inflow', category: 'FDI' },
  { id: 'fdiOutflow', name: 'FDI Outflow', category: 'FDI' },
  { id: 'exports', name: 'Exports', category: 'Trade' },
  { id: 'imports', name: 'Imports', category: 'Trade' },
  { id: 'exportComposition', name: 'Export Composition', category: 'Trade' },
  { id: 'remittances', name: 'Remittances Received', category: 'External Sector' },
  { id: 'population', name: 'Population', category: 'Demographics' },
  { id: 'urbanizationRate', name: 'Urbanization Rate', category: 'Demographics' },
  { id: 'hdi', name: 'HDI', category: 'Demographics' },
  { id: 'unemploymentRate', name: 'Unemployment Rate', category: 'Employment' },
  { id: 'digitalEconomyShare', name: 'Digital Economy Share', category: 'Economy' },
  { id: 'manufacturingShare', name: 'Manufacturing Share', category: 'Economy' },
  { id: 'agricultureShare', name: 'Agriculture Share', category: 'Economy' },
  { id: 'servicesShare', name: 'Services Share', category: 'Economy' },
  { id: 'inrUsd', name: 'INR/USD Exchange Rate', category: 'Exchange Rate' },
  { id: 'stockMarketCap', name: 'Stock Market Cap', category: 'Finance' },
  { id: 'fxReserves', name: 'Foreign Exchange Reserves', category: 'External Sector' },
  { id: 'externalDebt', name: 'External Debt', category: 'External Sector' },
];

const COUNTRIES = [
  { code: 'IND', name: 'India' },
  { code: 'USA', name: 'United States' },
  { code: 'CHN', name: 'China' },
  { code: 'DEU', name: 'Germany' },
  { code: 'JPN', name: 'Japan' },
  { code: 'GBR', name: 'United Kingdom' },
];

const OPERATORS: { value: ConditionOperator; label: string }[] = [
  { value: '>', label: 'Greater than (>)' },
  { value: '<', label: 'Less than (<)' },
  { value: '=', label: 'Equals (=)' },
  { value: '>=', label: 'Greater or equal (≥)' },
  { value: '<=', label: 'Less or equal (≤)' },
  { value: '±%', label: 'Percent change (±%)' },
  { value: 'range', label: 'Within range' },
];

const SEVERITY_OPTIONS: { value: SeverityLevel; label: string; color: string }[] = [
  { value: 'info', label: 'Info', color: 'bg-blue-500' },
  { value: 'warning', label: 'Warning', color: 'bg-yellow-500' },
  { value: 'critical', label: 'Critical', color: 'bg-red-500' },
];

const NOTIFICATION_CHANNELS: { value: NotificationChannel; label: string; icon: string }[] = [
  { value: 'in-app', label: 'In-App', icon: '💬' },
  { value: 'email', label: 'Email', icon: '📧' },
  { value: 'push', label: 'Browser Push', icon: '🔔' },
];

interface AddThresholdModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export const AddThresholdModal: React.FC<AddThresholdModalProps> = ({
  isOpen,
  onClose,
  onSaved,
}) => {
   const addThreshold = useAlertStore((state: AlertStore) => state.addThreshold);

  const [searchTerm, setSearchTerm] = useState('');
  const [indicatorId, setIndicatorId] = useState('');
  const [countryCode, setCountryCode] = useState<CountryCode>('IND');
  const [operator, setOperator] = useState<ConditionOperator>('<');
  const [value, setValue] = useState('');
  const [rangeMin, setRangeMin] = useState('');
  const [rangeMax, setRangeMax] = useState('');
  const [percentChange, setPercentChange] = useState('');
  const [severity, setSeverity] = useState<SeverityLevel>('warning');
  const [notifyVia, setNotifyVia] = useState<NotificationChannel[]>(['in-app']);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filteredIndicators = INDICATORS.filter((ind) =>
    ind.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ind.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Auto-determine severity based on indicator thresholds (simple heuristics)
  const autoDetectSeverity = (indId: string, op: ConditionOperator, val: number): SeverityLevel => {
    if (indId === 'gdpGrowthRate') {
      if (op === '<' && val < 4) return 'critical';
      if (op === '<' && val < 5) return 'warning';
    }
    if (indId === 'inflationRate') {
      if (op === '>' && val > 6) return 'critical';
      if (op === '>' && val > 5) return 'warning';
    }
    if (indId === 'repoRate') {
      if (op === '>' && val > 7) return 'critical';
    }
    if (indId === 'fiscalDeficit' && op === '>' && val > 6) return 'critical';
    if (indId === 'governmentDebt' && op === '>' && val > 70) return 'warning';
    return 'info';
  };

  // Update severity when indicator/operator/value changes
  useEffect(() => {
    if (indicatorId && operator && value) {
      const numVal = parseFloat(value);
      if (!isNaN(numVal)) {
        const detected = autoDetectSeverity(indicatorId, operator, numVal);
        setSeverity(detected);
      }
    }
  }, [indicatorId, operator, value]);

  const resetForm = () => {
    setSearchTerm('');
    setIndicatorId('');
    setCountryCode('IND');
    setOperator('<');
    setValue('');
    setRangeMin('');
    setRangeMax('');
    setPercentChange('');
    setSeverity('warning');
    setNotifyVia(['in-app']);
    setErrors({});
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!indicatorId) newErrors.indicator = 'Please select an indicator';
    if (!value && operator !== 'range') newErrors.value = 'Please enter a threshold value';
    if (operator === 'range') {
      if (!rangeMin || !rangeMax) newErrors.range = 'Please enter both min and max';
      if (rangeMin && rangeMax && parseFloat(rangeMin) >= parseFloat(rangeMax)) {
        newErrors.range = 'Min must be less than max';
      }
    }
    if (operator === '±%' && !percentChange) newErrors.percent = 'Please enter percent change';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const thresholdData = {
      indicatorId,
      countryCode,
      operator,
      value: parseFloat(value),
      rangeMin: operator === 'range' ? parseFloat(rangeMin) : undefined,
      rangeMax: operator === 'range' ? parseFloat(rangeMax) : undefined,
      percentChange: operator === '±%' ? parseFloat(percentChange) : undefined,
      severity,
      enabled: true,
      notifyVia,
    };

    addThreshold(thresholdData);
    onSaved();
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

   return (
     <FocusTrap>
       <div className="fixed inset-0 z-50 flex items-center justify-center">
         {/* Backdrop */}
         <div
           className="absolute inset-0 bg-black/70 backdrop-blur-sm"
           onClick={onClose}
         />

      {/* Modal */}
      <div className="relative w-full max-w-lg mx-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-[var(--accent-cyan)]" />
            <h2 className="text-lg font-semibold">Add Alert Threshold</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-[var(--bg-card-hover)] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Indicator Search */}
          <div>
            <label className="block text-sm font-medium mb-1.5">Indicator</label>
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search indicators..."
                className="w-full px-3 py-2 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-lg text-sm focus:outline-none focus:border-[var(--accent-purple)]"
                list="indicators-list"
              />
              <datalist id="indicators-list">
                {filteredIndicators.map((ind) => (
                  <option key={ind.id} value={ind.name} data-id={ind.id} />
                ))}
              </datalist>
            </div>
            {searchTerm && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg shadow-lg max-h-48 overflow-y-auto z-10">
                {filteredIndicators.map((ind) => (
                  <button
                    key={ind.id}
                    type="button"
                    onClick={() => {
                      setIndicatorId(ind.id);
                      setSearchTerm(ind.name);
                    }}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-[var(--bg-card-hover)] first:rounded-t-lg last:rounded-b-lg"
                  >
                    <span className="font-medium">{ind.name}</span>
                    <span className="text-xs text-[var(--text-muted)] ml-2">{ind.category}</span>
                  </button>
                ))}
              </div>
            )}
            {errors.indicator && <p className="text-[var(--accent-red)] text-xs mt-1">{errors.indicator}</p>}
          </div>

          {/* Country */}
          <div>
            <label className="block text-sm font-medium mb-1.5">Country</label>
            <select
              value={countryCode}
               onChange={(e) => setCountryCode(e.target.value as CountryCode)}
              className="w-full px-3 py-2 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-lg text-sm focus:outline-none focus:border-[var(--accent-purple)]"
            >
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Condition */}
          <div>
            <label className="block text-sm font-medium mb-1.5">Condition</label>
            <div className="grid grid-cols-2 gap-2">
              {OPERATORS.map((op) => (
                <button
                  key={op.value}
                  type="button"
                  onClick={() => setOperator(op.value)}
                  className={`px-3 py-2 rounded border text-sm transition-colors ${
                    operator === op.value
                      ? 'bg-[var(--accent-purple)]/20 border-[var(--accent-purple)] text-[var(--accent-purple)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-purple)]'
                  }`}
                >
                  {op.label}
                </button>
              ))}
            </div>
          </div>

          {/* Threshold Value / Range */}
          <div className="grid grid-cols-2 gap-4">
            {operator !== 'range' ? (
              <div>
                <label className="block text-sm font-medium mb-1.5">Threshold Value</label>
                <input
                  type="number"
                  step="0.1"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="e.g. 5.0"
                  className="w-full px-3 py-2 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-lg text-sm focus:outline-none focus:border-[var(--accent-purple)]"
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Min Value</label>
                  <input
                    type="number"
                    step="0.1"
                    value={rangeMin}
                    onChange={(e) => setRangeMin(e.target.value)}
                    placeholder="Min"
                    className="w-full px-3 py-2 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-lg text-sm focus:outline-none focus:border-[var(--accent-purple)]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Max Value</label>
                  <input
                    type="number"
                    step="0.1"
                    value={rangeMax}
                    onChange={(e) => setRangeMax(e.target.value)}
                    placeholder="Max"
                    className="w-full px-3 py-2 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-lg text-sm focus:outline-none focus:border-[var(--accent-purple)]"
                  />
                </div>
              </>
            )}

            {operator === '±%' && (
              <div>
                <label className="block text-sm font-medium mb-1.5">Percent Change (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={percentChange}
                  onChange={(e) => setPercentChange(e.target.value)}
                  placeholder="e.g. 2.5"
                  className="w-full px-3 py-2 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-lg text-sm focus:outline-none focus:border-[var(--accent-purple)]"
                />
              </div>
            )}
          </div>

          {errors.value && <p className="text-[var(--accent-red)] text-xs">{errors.value}</p>}
          {errors.range && <p className="text-[var(--accent-red)] text-xs">{errors.range}</p>}
          {errors.percent && <p className="text-[var(--accent-red)] text-xs">{errors.percent}</p>}

          {/* Severity (auto-detected but overridable) */}
          <div>
            <label className="block text-sm font-medium mb-1.5">
              Severity <span className="text-[var(--text-muted)]">(auto-detected)</span>
            </label>
            <div className="flex gap-2">
              {SEVERITY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSeverity(opt.value)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded border text-sm transition-colors ${
                    severity === opt.value
                      ? 'bg-[var(--accent-purple)]/20 border-[var(--accent-purple)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-purple)]'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${opt.color}`} />
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Notification Channels */}
          <div>
            <label className="block text-sm font-medium mb-1.5">Notify via</label>
            <div className="flex flex-wrap gap-2">
              {NOTIFICATION_CHANNELS.map((ch) => {
                const isChecked = notifyVia.includes(ch.value);
                return (
                  <button
                    key={ch.value}
                    type="button"
                    onClick={() => {
                      if (isChecked) {
                        setNotifyVia(notifyVia.filter((c) => c !== ch.value));
                      } else {
                        setNotifyVia([...notifyVia, ch.value]);
                      }
                    }}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded border text-sm transition-colors ${
                      isChecked
                        ? 'bg-[var(--accent-purple)]/20 border-[var(--accent-purple)]'
                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <span>{ch.icon}</span>
                    {ch.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-[var(--border-subtle)] rounded-lg text-sm hover:bg-[var(--bg-card-hover)] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-[var(--accent-purple)] text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Save Alert
            </button>
          </div>
         </form>
       </div>
     </div>
      </FocusTrap>
   );
};
