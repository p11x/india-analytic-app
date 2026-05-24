import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'default',
  size = 'md',
  active = false,
  className = '',
  children,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--accent-purple)] disabled:opacity-50 disabled:pointer-events-none';

  const variantStyles = {
    default: 'bg-[var(--accent-purple)] text-white hover:opacity-90',
    outline: 'bg-transparent border border-[rgba(255,255,255,0.1)] text-[var(--text-primary)] hover:bg-[var(--panel-hover)]',
    ghost: 'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--panel-hover)]',
  };

  const sizeStyles = {
    sm: 'px-2.5 py-1 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-2.5 text-base',
  };

  const activeStyles = active ? 'ring-2 ring-[var(--accent-purple)] bg-[var(--panel-hover)]' : '';

  const classes = `${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${activeStyles} ${className}`.trim();

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
};

export default Button;
