import React from 'react';

export interface BadgeProps {
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'danger' | 'info';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  children,
  className = '',
}) => {
  const variantClasses = {
    default: 'bg-[var(--panel-hover)] text-[var(--text-secondary)]',
    secondary: 'bg-[var(--border-subtle)] text-[var(--text-primary)]',
    success: 'bg-green-900/50 text-green-400 border border-green-500/30',
    warning: 'bg-yellow-900/50 text-yellow-400 border border-yellow-500/30',
    danger: 'bg-red-900/50 text-red-400 border border-red-500/30',
    info: 'bg-blue-900/50 text-blue-400 border border-blue-500/30',
  };

  return (
    <span
      className={`
        inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium
        ${variantClasses[variant]}
        ${className}
      `}
    >
      {children}
    </span>
  );
};

export default Badge;
