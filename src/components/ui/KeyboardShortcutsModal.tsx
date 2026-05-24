import React from 'react';
import FocusTrap from 'focus-trap-react';
import { X, Keyboard } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const shortcuts = [
  { keys: ['?'], description: 'Show/hide this help' },
  { keys: ['1'], description: 'Dashboard Overview' },
  { keys: ['2'], description: 'GDP & Growth' },
  { keys: ['3'], description: 'Trade & Investment' },
  { keys: ['4'], description: 'Inflation & Monetary' },
  { keys: ['5'], description: 'Forecasting' },
  { keys: ['6'], description: 'Compare Countries' },
  { keys: ['7'], description: 'Global Map' },
  { keys: ['8'], description: 'Report Builder' },
  { keys: ['9'], description: 'Annotations' },
  { keys: ['t'], description: 'Toggle theme (dark/light)' },
  { keys: ['r'], description: 'Refresh data' },
  { keys: ['/'], description: 'Focus search bar' },
];

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <FocusTrap>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50" onClick={e => e.target === e.currentTarget && onClose()}>
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl shadow-2xl w-full max-w-lg p-6 animate-scale-in">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Keyboard className="w-5 h-5 text-[var(--accent-purple)]" />
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">Keyboard Shortcuts</h2>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-[var(--bg-card-hover)] transition-colors" aria-label="Close">
              <X className="w-5 h-5 text-[var(--text-secondary)]" />
            </button>
          </div>

          {/* Shortcuts List */}
          <div className="grid gap-3">
            {shortcuts.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-2 border-b border-[rgba(255,255,255,0.06)] last:border-0">
                <span className="text-sm text-[var(--text-secondary)]">{item.description}</span>
                <div className="flex gap-1">
                  {item.keys.map((k, i) => (
                    <kbd key={i} className="px-2 py-1 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded text-xs font-mono text-[var(--text-primary)]">
                      {k}
                    </kbd>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="mt-6 text-center">
            <button onClick={onClose} className="px-5 py-2 bg-[var(--accent-purple)] text-white rounded-lg hover:opacity-90 transition-colors">
              Got it
            </button>
          </div>
        </div>
      </div>
    </FocusTrap>
  );
};

export default KeyboardShortcutsModal;
