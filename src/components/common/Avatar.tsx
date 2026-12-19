import React from 'react';
import { Megaphone, User, Users } from 'lucide-react';

interface AvatarProps {
  type?: 'user' | 'group' | 'channel';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  online?: boolean;
  ring?: 'none' | 'primary' | 'viewed';
  imageUrl?: string;
  surfaceBorder?: 'surface' | 'background';
  label?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  type = 'user',
  size = 'md',
  online = false,
  ring = 'none',
  imageUrl,
  surfaceBorder = 'surface',
  label = 'Avatar',
}) => {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-24 h-24',
  };

  const iconSizeMap = {
    sm: 'w-icon-sm h-icon-sm',
    md: 'w-icon h-icon',
    lg: 'w-icon-lg h-icon-lg',
    xl: 'w-icon-xl h-icon-xl',
  };

  const dotSizeMap = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-3 h-3',
    xl: 'w-4 h-4',
  };

  const borderClass =
    surfaceBorder === 'background'
      ? 'border-light-background dark:border-dark-background'
      : 'border-light-surface dark:border-dark-surface';

  const Icon = type === 'group' ? Users : type === 'channel' ? Megaphone : User;

  const core = (
    <div
      role="img"
      aria-label={label}
      className={`relative ${sizeMap[size]} rounded-full bg-light-chat-canvas dark:bg-dark-incoming-bubble text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center shrink-0 border border-light-divider dark:border-dark-divider overflow-hidden`}
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={label}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      ) : (
        <Icon className={iconSizeMap[size]} aria-hidden="true" />
      )}
      {online && (
        <span
          className={`absolute bottom-0 right-0 ${dotSizeMap[size]} rounded-full bg-primary border-2 ${borderClass}`}
          aria-hidden="true"
        />
      )}
    </div>
  );

  if (ring === 'none') return core;

  return (
    <div
      className={`p-xs rounded-full border-2 shrink-0 ${
        ring === 'primary'
          ? 'border-primary'
          : 'border-light-divider dark:border-dark-divider'
      }`}
    >
      {core}
    </div>
  );
};
