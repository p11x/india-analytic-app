import React from 'react';

export const EmptyState: React.FC<{ message?: string }> = ({ message = 'No data available' }) => (
  <div className="h-full flex items-center justify-center bg-[var(--panel-hover)] rounded-lg">
    <div className="text-center text-[var(--text-secondary)]">
      <p>{message}</p>
    </div>
  </div>
);