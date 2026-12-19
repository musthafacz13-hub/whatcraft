import React from 'react';
import { CircleDot, MessagesSquare, Phone, Settings } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MainTab } from '../../types/whatscraft';

export const BottomNav: React.FC<{ active: MainTab }> = ({ active }) => {
  const { setActiveTab, replaceScreen, conversations } = useApp();

  const totalUnread = conversations
    .filter((c) => !c.archived && !c.locked)
    .reduce((sum, c) => sum + c.unreadCount, 0);

  const handleSelect = (tab: MainTab) => {
    setActiveTab(tab);
    if (tab === 'chats') replaceScreen('chats-home');
    if (tab === 'updates') replaceScreen('updates');
    if (tab === 'calls') replaceScreen('calls');
    if (tab === 'settings') replaceScreen('settings');
  };

  const tabs: { id: MainTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'chats', label: 'Chats', icon: MessagesSquare },
    { id: 'updates', label: 'Updates', icon: CircleDot },
    { id: 'calls', label: 'Calls', icon: Phone },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <nav
      aria-label="Bottom navigation"
      className="shrink-0 sticky bottom-0 z-10 grid grid-cols-4 bg-light-surface dark:bg-dark-surface border-t border-light-divider dark:border-dark-divider px-sm pt-xs pb-safe"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => handleSelect(tab.id)}
            className={`flex flex-col items-center justify-center gap-xs min-h-row rounded-card transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer ${
              isActive
                ? 'text-primary-dark dark:text-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <div
              className={`relative inline-flex items-center justify-center px-md py-xs rounded-full ${
                isActive ? 'bg-primary-soft dark:bg-primary/20' : ''
              }`}
            >
              <Icon className="w-icon h-icon" aria-hidden="true" />
              {tab.id === 'chats' && totalUnread > 0 && (
                <span
                  aria-label={`${totalUnread} unread`}
                  className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-badge h-badge px-xs rounded-full bg-primary-dark text-light-surface"
                >
                  <span className="text-caption-medium tabular-nums">
                    {totalUnread > 99 ? '99+' : totalUnread}
                  </span>
                </span>
              )}
            </div>
            <span
              className={`font-caption whitespace-nowrap ${
                isActive ? 'text-caption-medium' : 'text-caption'
              }`}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
