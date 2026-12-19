import React, { useRef, useState } from 'react';
import {
  Ban,
  Camera,
  Check,
  ChevronRight,
  Moon,
  Plus,
  Shield,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../common/Avatar';
import { EmptyStateCard } from '../common/Dialogs';
import { AppBar, Button, Input, ListRow, Switch } from '../common/UI';

export const EditProfileScreen: React.FC<{ isDesktopPane?: boolean }> = ({
  isDesktopPane = false,
}) => {
  const { profile, updateProfile, goBack, requestPermission, showToast } = useApp();
  const [name, setName] = useState(profile.name);
  const [about, setAbout] = useState(profile.about);
  const [phone, setPhone] = useState(profile.phone);
  const [email, setEmail] = useState(profile.email);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim(),
      about: about.trim(),
      phone: phone.trim(),
      email: email.trim(),
      avatarUrl,
    });
    showToast('Profile saved');
    goBack();
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full overflow-hidden bg-light-background dark:bg-dark-background">
      <AppBar title="Edit profile" onBack={isDesktopPane ? undefined : goBack} />
      <form
        onSubmit={handleSave}
        className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-lg p-lg pb-safe-lg max-w-frame-lg w-full mx-auto"
      >
        <div className="flex justify-center">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const r = new FileReader();
              r.onload = () => {
                if (typeof r.result === 'string') setAvatarUrl(r.result);
              };
              r.readAsDataURL(f);
            }}
          />
          <button
            type="button"
            aria-label="Change profile photo"
            onClick={() => requestPermission('camera', () => fileRef.current?.click())}
            className="relative w-24 h-24 rounded-full bg-light-chat-canvas dark:bg-dark-incoming-bubble border border-light-divider dark:border-dark-divider flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer hover:bg-light-surface dark:hover:bg-dark-surface transition-colors"
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-full h-full rounded-full object-cover" />
            ) : (
              <User className="w-icon-xl h-icon-xl" aria-hidden="true" />
            )}
            <span className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary-dark text-light-surface border-2 border-light-surface dark:border-dark-surface flex items-center justify-center shadow-surface">
              <Camera className="w-icon-sm h-icon-sm" aria-hidden="true" />
            </span>
          </button>
        </div>

        <Input
          id="ep-name"
          type="text"
          label="Name"
          labelRight={
            <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {name.length}/25
            </span>
          }
          maxLength={25}
          placeholder="Your display name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          surface="surface"
        />

        <Input
          id="ep-about"
          type="text"
          label="About"
          maxLength={139}
          placeholder="Add a short status"
          value={about}
          onChange={(e) => setAbout(e.target.value)}
          surface="surface"
        />

        <Input
          id="ep-phone"
          type="tel"
          label="Phone"
          placeholder="Phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          surface="surface"
          className="tabular-nums"
        />

        <Input
          id="ep-email"
          type="email"
          label="Email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          surface="surface"
        />

        <Button type="submit" variant="primary" fullWidth className="mt-auto">
          Save changes
        </Button>
      </form>
    </div>
  );
};

export const AccountSettingsScreen: React.FC<{ isDesktopPane?: boolean }> = ({
  isDesktopPane = false,
}) => {
  const {
    accountSecurity,
    updateAccountSecurity,
    profile,
    openDialog,
    deleteAccount,
    showToast,
    navigate,
    goBack,
  } = useApp();

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full overflow-hidden bg-light-background dark:bg-dark-background">
      <AppBar title="Account" onBack={isDesktopPane ? undefined : goBack} />
      <main className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-md py-md pb-safe-lg">
        <section className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider divide-y divide-light-divider dark:divide-dark-divider">
          <ListRow
            size="sm"
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Security notifications
              </span>
            }
            subtitle={
              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Show alerts when a contact's security code changes
              </span>
            }
            trailing={
              <Switch
                ariaLabel="Security notifications"
                checked={accountSecurity.securityNotifications}
                onToggle={() =>
                  updateAccountSecurity({
                    securityNotifications: !accountSecurity.securityNotifications,
                  })
                }
              />
            }
          />
          <ListRow
            size="sm"
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Two-step verification
              </span>
            }
            subtitle={
              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {accountSecurity.twoStepVerification ? 'Enabled with PIN' : 'Off'}
              </span>
            }
            trailing={
              <Switch
                ariaLabel="Two-step verification"
                checked={accountSecurity.twoStepVerification}
                onToggle={() => {
                  const next = !accountSecurity.twoStepVerification;
                  updateAccountSecurity({ twoStepVerification: next, pinSet: next });
                  showToast(next ? 'Two-step verification enabled' : 'Two-step verification disabled');
                }}
              />
            }
          />
        </section>

        <section className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider divide-y divide-light-divider dark:divide-dark-divider">
          <ListRow
            size="sm"
            onClick={() => navigate('edit-profile')}
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Email address
              </span>
            }
            subtitle={
              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {profile.email || 'Not set'}
              </span>
            }
            trailing={
              <ChevronRight
                className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              />
            }
          />

          <ListRow
            size="sm"
            onClick={() => navigate('forgot-password')}
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Reset password / recovery
              </span>
            }
            trailing={
              <ChevronRight
                className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              />
            }
          />

          <ListRow
            size="sm"
            onClick={() => showToast('Account info report requested')}
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Request account info
              </span>
            }
            trailing={
              <ChevronRight
                className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              />
            }
          />
        </section>

        <section className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider">
          <ListRow
            size="sm"
            destructive
            onClick={() =>
              openDialog({
                title: 'Delete your account?',
                description:
                  'This will erase your local profile, messages, and settings on this device.',
                confirmLabel: 'Delete account',
                destructive: true,
                onConfirm: deleteAccount,
              })
            }
            leading={<Trash2 className="w-icon h-icon text-error shrink-0" aria-hidden="true" />}
            title={<span className="text-body-medium text-error">Delete account</span>}
          />
        </section>
      </main>
    </div>
  );
};

export const PrivacySettingsScreen: React.FC<{ isDesktopPane?: boolean }> = ({
  isDesktopPane = false,
}) => {
  const { privacy, updatePrivacy, contacts, navigate, goBack } = useApp();
  const blockedCount = contacts.filter((c) => c.isBlocked).length;

  const cycleAudience = (val: 'Everyone' | 'My contacts' | 'Nobody') =>
    val === 'Everyone' ? 'My contacts' : val === 'My contacts' ? 'Nobody' : 'Everyone';

  const cycleTimer = (val: 'off' | '24h' | '7d' | '90d') =>
    val === 'off' ? '24h' : val === '24h' ? '7d' : val === '7d' ? '90d' : 'off';

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full overflow-hidden bg-light-background dark:bg-dark-background">
      <AppBar title="Privacy" onBack={isDesktopPane ? undefined : goBack} />
      <main className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-md py-md pb-safe-lg">
        <section className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider divide-y divide-light-divider dark:divide-dark-divider">
          <ListRow
            size="sm"
            onClick={() => updatePrivacy({ lastSeen: cycleAudience(privacy.lastSeen) })}
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Last seen and online
              </span>
            }
            subtitle={
              <span className="text-caption text-primary-dark dark:text-primary">
                {privacy.lastSeen}
              </span>
            }
            trailing={
              <ChevronRight
                className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              />
            }
          />

          <ListRow
            size="sm"
            onClick={() => updatePrivacy({ profilePhoto: cycleAudience(privacy.profilePhoto) })}
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Profile photo
              </span>
            }
            subtitle={
              <span className="text-caption text-primary-dark dark:text-primary">
                {privacy.profilePhoto}
              </span>
            }
            trailing={
              <ChevronRight
                className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              />
            }
          />

          <ListRow
            size="sm"
            onClick={() => updatePrivacy({ about: cycleAudience(privacy.about) })}
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                About
              </span>
            }
            subtitle={
              <span className="text-caption text-primary-dark dark:text-primary">
                {privacy.about}
              </span>
            }
            trailing={
              <ChevronRight
                className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              />
            }
          />

          <ListRow
            size="sm"
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Read receipts
              </span>
            }
            subtitle={
              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                If turned off, you won't send or receive read receipts
              </span>
            }
            trailing={
              <Switch
                ariaLabel="Read receipts"
                checked={privacy.readReceipts}
                onToggle={() => updatePrivacy({ readReceipts: !privacy.readReceipts })}
              />
            }
          />
        </section>

        <section className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider divide-y divide-light-divider dark:divide-dark-divider">
          <ListRow
            size="sm"
            onClick={() =>
              updatePrivacy({ defaultDisappearing: cycleTimer(privacy.defaultDisappearing) })
            }
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Default message timer
              </span>
            }
            subtitle={
              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {privacy.defaultDisappearing === 'off' ? 'Off' : privacy.defaultDisappearing}
              </span>
            }
            trailing={
              <ChevronRight
                className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              />
            }
          />

          <ListRow
            size="sm"
            onClick={() => navigate('blocked-contacts')}
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Blocked contacts
              </span>
            }
            subtitle={
              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {blockedCount}
              </span>
            }
            trailing={
              <ChevronRight
                className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              />
            }
          />

          <ListRow
            size="sm"
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                App lock
              </span>
            }
            subtitle={
              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Require passcode when opening locked chats
              </span>
            }
            trailing={
              <Switch
                ariaLabel="App lock"
                checked={privacy.appLock}
                onToggle={() => updatePrivacy({ appLock: !privacy.appLock })}
              />
            }
          />
        </section>
      </main>
    </div>
  );
};

export const BlockedContactsScreen: React.FC<{ isDesktopPane?: boolean }> = ({
  isDesktopPane = false,
}) => {
  const { contacts, toggleBlockContact, goBack } = useApp();
  const [pickerOpen, setPickerOpen] = useState(false);

  const blocked = contacts.filter((c) => c.isBlocked);
  const unblocked = contacts.filter((c) => !c.isBlocked);

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full overflow-hidden bg-light-surface dark:bg-dark-surface">
      <AppBar
        title="Blocked contacts"
        onBack={isDesktopPane ? undefined : goBack}
        rightSlot={
          <Button
            variant="icon"
            aria-label="Add blocked contact"
            onClick={() => setPickerOpen((v) => !v)}
            className="text-primary-dark dark:text-primary hover:bg-primary-soft dark:hover:bg-primary/20"
          >
            <Plus className="w-icon h-icon" aria-hidden="true" />
          </Button>
        }
      />

      {pickerOpen && (
        <div className="shrink-0 bg-light-background dark:bg-dark-background border-b border-light-divider dark:border-dark-divider p-md flex flex-col gap-sm">
          <span className="text-caption-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Select a contact to block
          </span>
          {unblocked.length > 0 ? (
            <div className="flex flex-wrap gap-sm">
              {unblocked.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    toggleBlockContact(c.id);
                    setPickerOpen(false);
                  }}
                  className="min-h-tap px-md rounded-full bg-light-surface dark:bg-dark-surface border border-light-divider dark:border-dark-divider text-caption-medium text-light-on-surface dark:text-dark-on-surface hover:border-error cursor-pointer transition-colors"
                >
                  {c.displayName || c.roleLabel}
                </button>
              ))}
            </div>
          ) : (
            <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No unblocked contacts available.
            </span>
          )}
        </div>
      )}

      <main className="flex-1 min-h-0 overflow-y-auto flex flex-col divide-y divide-light-divider dark:divide-dark-divider pb-safe">
        {blocked.length > 0 ? (
          blocked.map((c) => (
            <ListRow
              key={c.id}
              size="md"
              leading={<Avatar type="user" size="md" label={c.displayName || c.roleLabel} />}
              title={
                <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                  {c.displayName || c.roleLabel || 'Contact'}
                </span>
              }
              trailing={
                <Button
                  variant="outline"
                  size="tap"
                  onClick={() => toggleBlockContact(c.id)}
                  className="text-primary-dark dark:text-primary text-caption-medium hover:bg-primary-soft dark:hover:bg-primary/20"
                >
                  Unblock
                </Button>
              }
            />
          ))
        ) : (
          <EmptyStateCard
            icon={Ban}
            title="No blocked contacts"
            description="Blocked contacts cannot call you or send you messages."
            actionLabel="Block a contact"
            onAction={() => setPickerOpen(true)}
          />
        )}
      </main>
    </div>
  );
};

export const ChatsSettingsScreen: React.FC<{ isDesktopPane?: boolean }> = ({
  isDesktopPane = false,
}) => {
  const { theme, setTheme, archiveAllChats, clearAllChats, openDialog, goBack } = useApp();

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full overflow-hidden bg-light-background dark:bg-dark-background">
      <AppBar title="Chats" onBack={isDesktopPane ? undefined : goBack} />
      <main className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-md py-md pb-safe-lg">
        <section className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider p-md flex flex-col gap-sm">
          <span className="text-caption-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Theme
          </span>
          <div className="grid grid-cols-2 gap-sm">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`min-h-control px-md rounded-card border flex items-center justify-center gap-sm cursor-pointer transition-colors ${
                theme === 'light'
                  ? 'border-primary bg-primary-soft text-primary-dark'
                  : 'border-light-divider dark:border-dark-divider text-light-on-surface dark:text-dark-on-surface hover:bg-light-background dark:hover:bg-dark-incoming-bubble/60'
              }`}
            >
              <Sun className="w-icon-sm h-icon-sm" aria-hidden="true" />
              <span className="text-body-medium">Light</span>
              {theme === 'light' && <Check className="w-icon-sm h-icon-sm" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`min-h-control px-md rounded-card border flex items-center justify-center gap-sm cursor-pointer transition-colors ${
                theme === 'dark'
                  ? 'border-primary bg-primary/20 text-primary'
                  : 'border-light-divider dark:border-dark-divider text-light-on-surface dark:text-dark-on-surface hover:bg-light-background dark:hover:bg-dark-incoming-bubble/60'
              }`}
            >
              <Moon className="w-icon-sm h-icon-sm" aria-hidden="true" />
              <span className="text-body-medium">Dark</span>
              {theme === 'dark' && <Check className="w-icon-sm h-icon-sm" aria-hidden="true" />}
            </button>
          </div>
        </section>

        <section className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider divide-y divide-light-divider dark:divide-dark-divider">
          <ListRow
            size="sm"
            onClick={() =>
              openDialog({
                title: 'Archive all chats?',
                description: 'All active conversations will move to the Archived folder.',
                confirmLabel: 'Archive all',
                onConfirm: archiveAllChats,
              })
            }
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Archive all chats
              </span>
            }
          />
          <ListRow
            size="sm"
            destructive
            onClick={() =>
              openDialog({
                title: 'Clear all chat histories?',
                description: 'Messages inside every conversation will be deleted.',
                confirmLabel: 'Clear all',
                destructive: true,
                onConfirm: clearAllChats,
              })
            }
            title={<span className="text-body-medium text-error">Clear all chats</span>}
          />
        </section>
      </main>
    </div>
  );
};

export const NotificationsSettingsScreen: React.FC<{ isDesktopPane?: boolean }> = ({
  isDesktopPane = false,
}) => {
  const { notifications, updateNotifications, requestPermission, goBack } = useApp();

  const cycleRingtone = (r: 'Default' | 'Chime' | 'Silent') =>
    r === 'Default' ? 'Chime' : r === 'Chime' ? 'Silent' : 'Default';

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full overflow-hidden bg-light-background dark:bg-dark-background">
      <AppBar title="Notifications" onBack={isDesktopPane ? undefined : goBack} />
      <main className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-md py-md pb-safe-lg">
        <section className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider divide-y divide-light-divider dark:divide-dark-divider">
          <ListRow
            size="sm"
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Conversation tones
              </span>
            }
            subtitle={
              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Play sounds for incoming and outgoing messages
              </span>
            }
            trailing={
              <Switch
                ariaLabel="Conversation tones"
                checked={notifications.conversationTones}
                onToggle={() =>
                  updateNotifications({ conversationTones: !notifications.conversationTones })
                }
              />
            }
          />
          <ListRow
            size="sm"
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Message alerts
              </span>
            }
            trailing={
              <Switch
                ariaLabel="Message alerts"
                checked={notifications.messageAlerts}
                onToggle={() =>
                  requestPermission('notifications', () =>
                    updateNotifications({ messageAlerts: !notifications.messageAlerts })
                  )
                }
              />
            }
          />
          <ListRow
            size="sm"
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Group alerts
              </span>
            }
            trailing={
              <Switch
                ariaLabel="Group alerts"
                checked={notifications.groupAlerts}
                onToggle={() =>
                  updateNotifications({ groupAlerts: !notifications.groupAlerts })
                }
              />
            }
          />
          <ListRow
            size="sm"
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Reaction notifications
              </span>
            }
            trailing={
              <Switch
                ariaLabel="Reaction notifications"
                checked={notifications.reactionNotifications}
                onToggle={() =>
                  updateNotifications({
                    reactionNotifications: !notifications.reactionNotifications,
                  })
                }
              />
            }
          />
        </section>

        <section className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider">
          <ListRow
            size="sm"
            onClick={() =>
              updateNotifications({
                callRingtone: cycleRingtone(notifications.callRingtone),
              })
            }
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Call ringtone
              </span>
            }
            subtitle={
              <span className="text-caption text-primary-dark dark:text-primary">
                {notifications.callRingtone}
              </span>
            }
            trailing={
              <ChevronRight
                className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              />
            }
          />
        </section>
      </main>
    </div>
  );
};

export const StorageSettingsScreen: React.FC<{ isDesktopPane?: boolean }> = ({
  isDesktopPane = false,
}) => {
  const { conversations, showToast, goBack } = useApp();
  const totalMessages = conversations.reduce((s, c) => s + c.messages.length, 0);

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full overflow-hidden bg-light-background dark:bg-dark-background">
      <AppBar title="Storage and data" onBack={isDesktopPane ? undefined : goBack} />
      <main className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-md py-md pb-safe-lg">
        <section className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider p-md flex flex-col gap-sm">
          <div className="flex items-center justify-between gap-md">
            <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
              Local workspace usage
            </span>
            <span className="text-body-medium text-primary-dark dark:text-primary tabular-nums">
              {totalMessages} messages
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-light-divider dark:bg-dark-divider overflow-hidden">
            <div className="w-1/4 h-full bg-primary rounded-full" />
          </div>
        </section>

        <section className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider">
          <ListRow
            size="sm"
            onClick={() => showToast('Cached media cleared')}
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Clear cached media
              </span>
            }
          />
        </section>
      </main>
    </div>
  );
};

export const HelpScreen: React.FC<{ isDesktopPane?: boolean }> = ({
  isDesktopPane = false,
}) => {
  const { openDialog, showToast, goBack } = useApp();
  return (
    <div className="flex flex-col flex-1 min-h-0 h-full overflow-hidden bg-light-background dark:bg-dark-background">
      <AppBar title="Help" onBack={isDesktopPane ? undefined : goBack} />
      <main className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-md py-md pb-safe-lg">
        <section className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider divide-y divide-light-divider dark:divide-dark-divider">
          <ListRow
            size="sm"
            onClick={() => showToast('Help center opened')}
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Help Center
              </span>
            }
            trailing={
              <ChevronRight
                className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              />
            }
          />
          <ListRow
            size="sm"
            onClick={() =>
              openDialog({
                title: 'Terms & Privacy Policy',
                description:
                  'Whatscraft respects your privacy. All messages and settings in this preview run locally in your browser.',
                confirmLabel: 'Close',
                onConfirm: () => {},
              })
            }
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Terms and Privacy Policy
              </span>
            }
            trailing={
              <ChevronRight
                className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                aria-hidden="true"
              />
            }
          />
          <ListRow
            size="md"
            leading={
              <Shield className="w-icon h-icon text-primary-dark dark:text-primary shrink-0" aria-hidden="true" />
            }
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Whatscraft Web
              </span>
            }
            subtitle={
              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Chat. Share. Create.
              </span>
            }
          />
        </section>
      </main>
    </div>
  );
};
