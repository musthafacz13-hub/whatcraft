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
      className={`animate-pulse rounded-full ${heightClass} ${widthClass} ${toneClasses[tone]} ${className}`}
    />
  );
};

export const ChatListSkeleton: React.FC<{ count?: number }> = ({ count = 5 }) => (
  <div role="status" aria-label="Loading conversations" className="flex flex-col divide-y divide-light-divider dark:divide-dark-divider">
    <span className="sr-only">Loading conversations…</span>
    {Array.from({ length: count }).map((_, idx) => (
      <div key={idx} className="flex items-center gap-md px-md py-sm min-h-row-lg">
        <div className="w-10 h-10 rounded-full bg-light-divider dark:bg-dark-divider animate-pulse shrink-0" />
        <div className="flex-1 flex flex-col gap-xs min-w-0">
          <div className="flex items-center justify-between gap-sm">
            <SkeletonBar widthClass={idx % 2 === 0 ? 'w-28' : 'w-36'} heightClass="h-3.5" tone="strong" />
            <SkeletonBar widthClass="w-10" heightClass="h-2.5" tone="subtle" />
          </div>
          <SkeletonBar widthClass={idx % 2 === 0 ? 'w-44' : 'w-36'} heightClass="h-3" tone="medium" />
        </div>
      </div>
    ))}
  </div>
);

export const ContactsListSkeleton: React.FC<{ count?: number }> = ({ count = 5 }) => (
  <div role="status" aria-label="Loading contacts" className="flex flex-col divide-y divide-light-divider dark:divide-dark-divider">
    <span className="sr-only">Loading contacts…</span>
    {Array.from({ length: count }).map((_, idx) => (
      <div key={idx} className="flex items-center gap-md px-md py-sm min-h-row-md">
        <div className="w-10 h-10 rounded-full bg-light-divider dark:bg-dark-divider animate-pulse shrink-0" />
        <div className="flex-1 flex flex-col gap-xs min-w-0">
          <SkeletonBar widthClass={idx % 2 === 0 ? 'w-32' : 'w-28'} heightClass="h-3.5" tone="strong" />
          <SkeletonBar widthClass="w-40" heightClass="h-2.5" tone="subtle" />
        </div>
      </div>
    ))}
  </div>
);

export const CallsListSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <div role="status" aria-label="Loading calls" className="flex flex-col divide-y divide-light-divider dark:divide-dark-divider">
    <span className="sr-only">Loading calls…</span>
    {Array.from({ length: count }).map((_, idx) => (
      <div key={idx} className="flex items-center justify-between gap-sm px-md py-sm min-h-row-lg">
        <div className="flex items-center gap-md min-w-0 flex-1">
          <div className="w-14 h-14 rounded-full bg-light-divider dark:bg-dark-divider animate-pulse shrink-0" />
          <div className="flex-1 flex flex-col gap-xs min-w-0">
            <SkeletonBar widthClass="w-32" heightClass="h-3.5" tone="strong" />
            <SkeletonBar widthClass="w-24" heightClass="h-2.5" tone="medium" />
          </div>
        </div>
        <div className="w-tap h-tap rounded-full bg-light-divider dark:bg-dark-divider animate-pulse shrink-0" />
      </div>
    ))}
  </div>
);

export const UpdatesListSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div role="status" aria-label="Loading updates" className="flex flex-col divide-y divide-light-divider dark:divide-dark-divider">
    <span className="sr-only">Loading updates…</span>
    {Array.from({ length: count }).map((_, idx) => (
      <div key={idx} className="flex items-center gap-md px-md py-sm min-h-row-md">
        <div className="w-10 h-10 rounded-full bg-light-divider dark:bg-dark-divider animate-pulse shrink-0" />
        <div className="flex-1 flex flex-col gap-xs min-w-0">
          <SkeletonBar widthClass="w-32" heightClass="h-3.5" tone="strong" />
          <SkeletonBar widthClass="w-20" heightClass="h-2.5" tone="medium" />
        </div>
      </div>
    ))}
  </div>
);
