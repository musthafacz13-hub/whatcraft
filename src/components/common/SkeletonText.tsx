import React from 'react';

interface SkeletonBarProps {
  widthClass?: string;
  heightClass?: string;
  tone?: 'strong' | 'medium' | 'subtle' | 'primary' | 'error' | 'bubble';
  className?: string;
}

export const SkeletonBar: React.FC<SkeletonBarProps> = ({
  widthClass = 'w-32',
  heightClass = 'h-3.5',
  tone = 'strong',
  className = '',
}) => {
  const toneClasses: Record<NonNullable<SkeletonBarProps['tone']>, string> = {
    strong: 'bg-light-on-surface/20 dark:bg-dark-on-surface/20',
    medium: 'bg-light-on-surface-variant/25 dark:bg-dark-on-surface-variant/25',
    subtle: 'bg-light-divider dark:bg-dark-divider',
    primary: 'bg-primary/40',
    error: 'bg-error/25',
    bubble: 'bg-light-on-surface/15 dark:bg-dark-on-surface/20',
  };

  return (
    <div
      aria-hidden="true"
      className={`rounded-full ${heightClass} ${widthClass} ${toneClasses[tone]} ${className}`}
    />
  );
};
