import { useState } from 'react';
import { Save, X } from 'lucide-react';
import FocusTrap from 'focus-trap-react';

const SaveScenarioModal: React.FC<{ onSave: (name: string) => void; onClose: () => void }> = ({ onSave, onClose }) => {
  const [name, setName] = useState('');

  return (
    <FocusTrap>
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
        <div className="bg-[var(--card-bg)] rounded-lg shadow-xl w-full max-w-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Save Scenario</h3>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Scenario name..."
          className="w-full p-2 bg-[var(--bg-base)] border border-[rgba(255,255,255,0.1)] rounded mb-4"
          autoFocus
        />
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Cancel</button>
          <button onClick={() => onSave(name)} disabled={!name.trim()} className="px-4 py-2 bg-[#a855f7] text-white rounded-lg flex items-center gap-2">
            <Save className="w-4 h-4" /> Save
          </button>
         </div>
        </div>
      </div>
    </FocusTrap>
   );
};

export default SaveScenarioModal;
