import React from 'react';

export const ChartSkeleton: React.FC<{ message?: string }> = ({ message }) => (
  <div className="h-full flex items-center justify-center bg-[var(--panel-hover)] rounded-lg">
    <div className="text-center text-[var(--text-secondary)]">
      <div className="animate-spin w-8 h-8 border-2 border-[#a855f7] border-t-transparent rounded-full mx-auto mb-2" />
      <p>{message || 'Loading chart...'}</p>
    </div>
  </div>
);