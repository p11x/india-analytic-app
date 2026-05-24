import React from 'react';

interface ChartEmptyProps {
  message?: string;
  subMessage?: string;
  onAction?: () => void;
  actionLabel?: string;
  variant?: 'default' | 'error' | 'loading';
}

export const ChartEmpty: React.FC<ChartEmptyProps> = ({
  message = 'No data available',
  subMessage,
  onAction,
  actionLabel = 'Retry',
  variant = 'default',
}) => {
  const isLoading = variant === 'loading';
  const isError = variant === 'error';

  return (
    <div className="h-full flex items-center justify-center bg-[var(--panel-hover)] rounded-lg">
      <div className="text-center space-y-4">
        {isLoading && (
          <div className="flex items-center justify-center space-x-3">
            <div className="h-4 w-4 border-2 border-[var(--accent-purple)]/50 border-t-[var(--accent-purple)] rounded-full animate-spin"></div>
            <p className="text-[var(--text-secondary)]">Loading data...</p>
          </div>
        )}
        
        {!isLoading && (
          <>
            <p className="text-[var(--text-primary)] font-medium">{message}</p>
            {subMessage && <p className="text-[var(--text-secondary)]">{subMessage}</p>}
          </>
        )}
        
        {onAction && !isLoading && (
          <button
            onClick={onAction}
            className="mt-4 px-6 py-2 bg-[var(--accent-purple)] text-white text-sm font-medium rounded-lg hover:bg-[var(--accent-purple)]/90 transition-colors flex items-center justify-center space-x-2"
          >
            {actionLabel}
            {!isLoading && (
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>
        )}
        
        {isError && (
          <div className="mt-4 flex items-center justify-center space-x-2 text-[var(--text-secondary)]">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Click to retry</span>
          </div>
        )}
      </div>
    </div>
  );
};