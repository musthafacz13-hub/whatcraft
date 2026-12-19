import React, { useState } from 'react';
import {
  Bell,
  ChevronRight,
  CircleHelp,
  Copy,
  Database,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  QrCode,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../common/Avatar';
import { BottomNav } from '../common/BottomNav';
import { SkeletonBar } from '../common/SkeletonText';
import { AppBar, Button, Dialog, ListRow, SearchInput } from '../common/UI';

export const SettingsView: React.FC<{ isDesktopPanel?: boolean }> = ({
  isDesktopPanel = false,
}) => {
  const { profile, navigate, openDialog, logout, showToast } = useApp();
  const [query, setQuery] = useState('');
  const [qrOpen, setQrOpen] = useState(false);

  const items = [
    {
      id: 'account',
      label: 'Account',
      keywords: 'security two-step verification email delete',
      icon: KeyRound,
      onClick: () => navigate('account-settings'),
    },
    {
      id: 'privacy',
      label: 'Privacy',
      keywords: 'last seen blocked read receipts lock disappearing',
      icon: Lock,
      onClick: () => navigate('privacy-settings'),
    },
    {
      id: 'chats',
      label: 'Chats',
      keywords: 'theme dark light archive clear history',
      icon: MessageSquare,
      onClick: () => navigate('chats-settings'),
    },
    {
      id: 'notifications',
      label: 'Notifications',
      keywords: 'tones alerts ringtone reactions',
      icon: Bell,
      onClick: () => navigate('notifications-settings'),
    },
    {
      id: 'storage',
      label: 'Storage and data',
      keywords: 'media usage network cache',
      icon: Database,
      onClick: () => navigate('storage-settings'),
    },
    {
      id: 'help',
      label: 'Help',
      keywords: 'support terms privacy policy faq',
      icon: CircleHelp,
      onClick: () => navigate('help'),
    },
    {
      id: 'invite',
      label: 'Invite a friend',
      keywords: 'share link referral',
      icon: Users,
      onClick: () => {
        navigator.clipboard?.writeText('https://whatscraft.app/invite').catch(() => {});
        showToast('Invite link copied');
      },
    },
  ];

  const q = query.trim().toLowerCase();
  const filteredItems = items.filter(
    (item) =>
      !q || item.label.toLowerCase().includes(q) || item.keywords.includes(q)
  );

  return (
    <div
      className={`relative flex flex-col bg-light-surface dark:bg-dark-surface ${
        isDesktopPanel ? 'h-full' : 'min-h-dvh-screen'
      }`}
    >
      <AppBar
        title="Settings"
        headingVariant="heading"
        bottomSlot={
          <SearchInput
            id="settings-search"
            aria-label="Search settings"
            placeholder="Search settings"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        }
      />

      {/* Main Scrollable Content */}
      <main
        className={`flex-1 flex flex-col overflow-y-auto ${
          isDesktopPanel ? 'pb-md' : 'pb-tab-clear'
        }`}
      >
        {/* Profile Card */}
        <section
          aria-label="Profile"
          className="border-b border-light-divider dark:border-dark-divider"
        >
          <div className="flex items-center justify-between gap-md px-md py-md">
            <button
              type="button"
              onClick={() => navigate('edit-profile')}
              className="flex items-center gap-md min-w-0 flex-1 min-h-row-md text-left rounded-card hover:bg-light-background dark:hover:bg-dark-incoming-bubble/60 p-xs -m-xs transition-colors cursor-pointer"
            >
              <Avatar
                type="user"
                size="lg"
                imageUrl={profile.avatarUrl}
                label="Your profile avatar"
              />
              <div className="flex flex-col gap-xs min-w-0 flex-1">
                {profile.name ? (
                  <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                    {profile.name}
                  </span>
                ) : (
                  <SkeletonBar widthClass="w-32" heightClass="h-4" tone="strong" />
                )}
                {profile.about ? (
                  <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {profile.about}
                  </span>
                ) : (
                  <SkeletonBar widthClass="w-44" heightClass="h-3" tone="medium" />
                )}
              </div>
            </button>

            <Button
              variant="icon"
              aria-label="QR code"
              onClick={() => setQrOpen(true)}
              className="text-primary-dark dark:text-primary hover:bg-primary-soft dark:hover:bg-primary/20"
            >
              <QrCode className="w-icon h-icon" aria-hidden="true" />
            </Button>
          </div>
        </section>

        {/* Settings List */}
        <nav
          aria-label="Settings options"
          className="flex flex-col divide-y divide-light-divider dark:divide-dark-divider"
        >
          {filteredItems.map((item) => {
            const Icon = item.icon;
            return (
              <ListRow
                key={item.id}
                size="sm"
                onClick={item.onClick}
                leading={
                  <Icon
                    className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                    aria-hidden="true"
                  />
                }
                title={
                  <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                    {item.label}
                  </span>
                }
                trailing={
                  <ChevronRight
                    className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                    aria-hidden="true"
                  />
                }
              />
            );
          })}

          {(!q || 'log out'.includes(q)) && (
            <ListRow
              size="sm"
              destructive
              onClick={() =>
                openDialog({
                  title: 'Log out of Whatscraft?',
                  description:
                    'You will return to the sign-in screen. Your local conversations remain saved on this device.',
                  confirmLabel: 'Log out',
                  destructive: true,
                  onConfirm: logout,
                })
              }
              leading={<LogOut className="w-icon h-icon text-error shrink-0" aria-hidden="true" />}
              title={
                <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                  Log out
                </span>
              }
              trailing={<ChevronRight className="w-icon h-icon text-error shrink-0" aria-hidden="true" />}
              className="bg-error/5"
            />
          )}
        </nav>
      </main>

      {!isDesktopPanel && <BottomNav active="settings" />}

      {/* QR Code Modal */}
      <Dialog
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        title="My QR code"
        ariaLabel="Profile QR code"
        maxWidth="xs"
      >
        <div className="flex flex-col items-center gap-md text-center">
          <div className="w-qr-box h-qr-box rounded-card bg-light-background dark:bg-dark-background border border-light-divider dark:border-dark-divider flex items-center justify-center text-light-on-surface dark:text-dark-on-surface">
            <QrCode className="w-icon-qr h-icon-qr" aria-hidden="true" />
          </div>
          <p className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Scan this code to start a Whatscraft chat.
          </p>
          <Button
            variant="primary"
            size="tap"
            fullWidth
            onClick={() => {
              navigator.clipboard?.writeText('https://whatscraft.app/u/profile').catch(() => {});
              showToast('Profile link copied');
            }}
          >
            <Copy className="w-icon-sm h-icon-sm" aria-hidden="true" />
            <span>Copy profile link</span>
          </Button>
        </div>
      </Dialog>
    </div>
  );
};
