import React, { useEffect } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'icon';
  size?: 'tap' | 'control';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'control',
  fullWidth = false,
  className = '',
  type = 'button',
  children,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-sm rounded-full transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:pointer-events-none cursor-pointer';

  const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-primary-dark text-light-surface hover:bg-primary text-body-medium',
    secondary:
      'bg-light-background dark:bg-dark-background border border-light-divider dark:border-dark-divider text-light-on-surface dark:text-dark-on-surface hover:bg-light-chat-canvas dark:hover:bg-dark-incoming-bubble text-body-medium',
    outline:
      'bg-light-surface dark:bg-dark-surface border border-light-divider dark:border-dark-divider text-light-on-surface dark:text-dark-on-surface hover:bg-light-background dark:hover:bg-dark-incoming-bubble text-body-medium',
    ghost:
      'bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-chat-canvas dark:hover:bg-dark-incoming-bubble hover:text-light-on-surface dark:hover:text-dark-on-surface text-body-medium',
    destructive: 'bg-error text-light-surface hover:bg-error/90 text-body-medium',
    icon: 'w-tap h-tap min-w-tap min-h-tap p-0 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-chat-canvas dark:hover:bg-dark-incoming-bubble hover:text-light-on-surface dark:hover:text-dark-on-surface shrink-0',
  };

  const sizeClasses =
    variant === 'icon'
      ? ''
      : size === 'tap'
      ? 'min-h-tap min-w-tap px-md py-xs'
      : 'min-h-control min-w-tap px-lg py-sm';

  return (
    <button
      type={type}
      className={`${base} ${variantClasses[variant]} ${sizeClasses} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  labelRight?: React.ReactNode;
  error?: string | null;
  surface?: 'background' | 'surface';
}

export const Input: React.FC<InputProps> = ({
  label,
  labelRight,
  error,
  surface = 'background',
  id,
  className = '',
  ...props
}) => {
  const bgClass =
    surface === 'surface'
      ? 'bg-light-surface dark:bg-dark-surface'
      : 'bg-light-background dark:bg-dark-background focus-within:bg-light-surface dark:focus-within:bg-dark-surface';

  return (
    <div className="flex flex-col gap-xs w-full">
      {(label || labelRight) && (
        <div className="flex items-center justify-between gap-sm">
          {label && (
            <label
              htmlFor={id}
              className="text-body-medium text-light-on-surface dark:text-dark-on-surface"
            >
              {label}
            </label>
          )}
          {labelRight}
        </div>
      )}
      <div
        className={`flex items-center min-h-control px-md rounded-card border transition-colors duration-state-change ease-state-change ${bgClass} ${
          error
            ? 'border-error'
            : 'border-light-divider dark:border-dark-divider focus-within:border-primary'
        }`}
      >
        <input
          id={id}
          className={`w-full bg-transparent border-0 p-0 text-body text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:ring-0 ${className}`}
          {...props}
        />
      </div>
      {error && (
        <p role="alert" className="text-caption-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
};

interface SearchInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  rightSlot?: React.ReactNode;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  rightSlot,
  className = '',
  ...props
}) => (
  <div className="relative flex items-center w-full min-h-tap rounded-full bg-light-background dark:bg-dark-background border border-light-divider dark:border-dark-divider px-md gap-sm focus-within:border-primary focus-within:bg-light-surface dark:focus-within:bg-dark-surface transition-colors">
    <Search
      aria-hidden="true"
      className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
    />
    <input
      type="search"
      className={`flex-1 min-w-0 bg-transparent border-0 p-0 text-body text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:ring-0 ${className}`}
      {...props}
    />
    {rightSlot}
  </div>
);

interface AppBarProps {
  title?: string;
  subtitle?: string;
  headingVariant?: 'heading' | 'title';
  onBack?: () => void;
  backLabel?: string;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  bottomSlot?: React.ReactNode;
  className?: string;
}

export const AppBar: React.FC<AppBarProps> = ({
  title,
  subtitle,
  headingVariant = 'title',
  onBack,
  backLabel = 'Back',
  leftSlot,
  rightSlot,
  bottomSlot,
  className = '',
}) => (
  <header
    className={`shrink-0 sticky top-0 z-10 flex flex-col gap-sm px-md pt-safe bg-light-surface dark:bg-dark-surface border-b border-light-divider dark:border-dark-divider ${className}`}
  >
    <div className="flex items-center justify-between gap-sm min-h-row py-xs">
      <div className="flex items-center gap-xs min-w-0 flex-1">
        {onBack && (
          <Button variant="icon" aria-label={backLabel} onClick={onBack} className="-ml-sm">
            <ArrowLeft className="w-icon h-icon" aria-hidden="true" />
          </Button>
        )}
        {leftSlot}
        {title && (
          <div className="flex flex-col min-w-0">
            <h1
              className={`${
                headingVariant === 'heading'
                  ? 'font-heading text-heading'
                  : 'font-title text-title'
              } text-light-on-surface dark:text-dark-on-surface truncate`}
            >
              {title}
            </h1>
            {subtitle && (
              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate tabular-nums">
                {subtitle}
              </span>
            )}
          </div>
        )}
      </div>
      {rightSlot && <div className="relative flex items-center gap-xs shrink-0">{rightSlot}</div>}
    </div>
    {bottomSlot && <div className="flex flex-col gap-sm pb-sm">{bottomSlot}</div>}
  </header>
);

interface ListRowProps {
  leading?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  trailing?: React.ReactNode;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  selected?: boolean;
  destructive?: boolean;
  role?: string;
  ariaPressed?: boolean;
  className?: string;
}

export const ListRow: React.FC<ListRowProps> = ({
  leading,
  title,
  subtitle,
  trailing,
  onClick,
  size = 'sm',
  selected = false,
  destructive = false,
  role,
  ariaPressed,
  className = '',
}) => {
  const heightClass =
    size === 'lg' ? 'min-h-row-lg' : size === 'md' ? 'min-h-row-md' : 'min-h-row';

  const interactiveClass = onClick
    ? destructive
      ? 'hover:bg-error/10 cursor-pointer'
      : selected
      ? 'bg-primary-soft/60 dark:bg-primary/20 cursor-pointer'
      : 'hover:bg-light-background dark:hover:bg-dark-incoming-bubble/60 cursor-pointer'
    : '';

  const content = (
    <>
      <div className="flex items-center gap-md min-w-0 flex-1">
        {leading}
        <div className="flex flex-col gap-xs min-w-0 flex-1 text-left">
          {title}
          {subtitle}
        </div>
      </div>
      {trailing && <div className="flex items-center gap-xs shrink-0">{trailing}</div>}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        role={role}
        aria-pressed={ariaPressed}
        onClick={onClick}
        className={`w-full flex items-center justify-between gap-md px-md py-sm ${heightClass} text-left transition-colors duration-state-change ease-state-change ${interactiveClass} ${className}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      role={role}
      className={`w-full flex items-center justify-between gap-md px-md py-sm ${heightClass} ${className}`}
    >
      {content}
    </div>
  );
};

interface SwitchProps {
  checked: boolean;
  onToggle: () => void;
  ariaLabel: string;
}

export const Switch: React.FC<SwitchProps> = ({ checked, onToggle, ariaLabel }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    onClick={onToggle}
    className="inline-flex items-center justify-center min-w-tap min-h-tap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full"
  >
    <span
      className={`relative inline-flex h-lg w-tap items-center rounded-full p-xs transition-colors ${
        checked ? 'bg-primary-dark' : 'bg-light-divider dark:bg-dark-divider'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-md w-md rounded-full bg-light-surface shadow-surface transition-transform ${
          checked ? 'translate-x-md' : 'translate-x-0'
        }`}
      />
    </span>
  </button>
);

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  ariaLabel: string;
  children: React.ReactNode;
  compact?: boolean;
  responsiveCenter?: boolean;
}

export const Sheet: React.FC<SheetProps> = ({
  open,
  onClose,
  title,
  ariaLabel,
  children,
  compact = false,
  responsiveCenter = true,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 z-40 flex items-end justify-center ${
        responsiveCenter ? 'sm:items-center sm:p-md' : ''
      }`}
    >
      <div
        className="fixed inset-0 bg-light-on-surface/40 dark:bg-black/60"
        onClick={onClose}
        aria-hidden="true"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        className={`relative z-10 w-full max-w-frame-md bg-light-surface dark:bg-dark-surface rounded-t-card ${
          responsiveCenter ? 'sm:rounded-card' : ''
        } border-t sm:border border-light-divider dark:border-dark-divider shadow-elevated pt-sm pb-safe-lg px-md flex flex-col gap-sm overflow-hidden ${
          compact ? 'max-h-sheet-compact' : 'max-h-sheet'
        }`}
      >
        <div
          className="w-tap h-xs rounded-full bg-light-divider dark:bg-dark-divider mx-auto shrink-0"
          aria-hidden="true"
        />
        {title && (
          <div className="flex items-center justify-between gap-sm shrink-0">
            <h2 className="font-title text-title text-light-on-surface dark:text-dark-on-surface min-w-0 truncate">
              {title}
            </h2>
            <Button variant="icon" aria-label="Close" onClick={onClose}>
              <X className="w-icon h-icon" aria-hidden="true" />
            </Button>
          </div>
        )}
        <div className="overflow-y-auto min-h-0 flex-1 flex flex-col">{children}</div>
      </section>
    </div>
  );
};

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  ariaLabel?: string;
  children: React.ReactNode;
  maxWidth?: 'xs' | 'sm';
}

export const Dialog: React.FC<DialogProps> = ({
  open,
  onClose,
  title,
  ariaLabel,
  children,
  maxWidth = 'sm',
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-md">
      <div
        className="fixed inset-0 bg-light-on-surface/45 dark:bg-black/65"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel || title}
        className={`relative z-10 w-full ${
          maxWidth === 'xs' ? 'max-w-frame-xs' : 'max-w-frame-sm'
        } max-h-dialog rounded-card bg-light-surface dark:bg-dark-surface border border-light-divider dark:border-dark-divider p-md sm:p-lg shadow-elevated flex flex-col gap-md overflow-hidden`}
      >
        {title && (
          <div className="flex items-center justify-between gap-sm shrink-0">
            <h2 className="font-title text-title text-light-on-surface dark:text-dark-on-surface min-w-0">
              {title}
            </h2>
            <Button variant="icon" aria-label="Close dialog" onClick={onClose} className="-mr-sm shrink-0">
              <X className="w-icon h-icon" aria-hidden="true" />
            </Button>
          </div>
        )}
        <div className="flex flex-col gap-md overflow-y-auto min-h-0">{children}</div>
      </div>
    </div>
  );
};
