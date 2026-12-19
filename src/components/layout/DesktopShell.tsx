import React from 'react';
import {
  Archive,
  CircleDot,
  MessageCircle,
  MessagesSquare,
  Moon,
  Phone,
  Settings,
  Smartphone,
  Sun,
  User,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CallsView } from '../calls/CallsView';
import { ChatsHomeView } from '../chats/ChatsHomeView';
import { ContactInfoScreen } from '../chats/ContactInfoScreen';
import { ConversationPane } from '../chats/ConversationPane';
import { ForwardScreen } from '../chats/ForwardModal';
import { GlobalSearchScreen } from '../chats/GlobalSearchScreen';
import { LockedChatsScreen } from '../chats/LockedChatsScreen';
import { MessageInfoScreen } from '../chats/MessageInfoScreen';
import { NewChatScreen } from '../chats/NewChatScreen';
import { NewGroupScreen } from '../chats/NewGroupScreen';
import {
  AccountSettingsScreen,
  BlockedContactsScreen,
  ChatsSettingsScreen,
  EditProfileScreen,
  HelpScreen,
  NotificationsSettingsScreen,
  PrivacySettingsScreen,
  StorageSettingsScreen,
} from '../settings/SettingsSubScreens';
import { SettingsView } from '../settings/SettingsView';
import { UpdatesView } from '../updates/UpdatesView';

export const DesktopShell: React.FC = () => {
  const {
    screen,
    activeTab,
    setActiveTab,
    replaceScreen,
    navigate,
    conversations,
    profile,
    theme,
    toggleTheme,
    setDesktopPreviewMode,
  } = useApp();

  const totalUnread = conversations
    .filter((c) => !c.archived && !c.locked)
    .reduce((sum, c) => sum + c.unreadCount, 0);

  const renderMiddlePanel = () => {
    if (screen === 'archived-chats') {
      return <ChatsHomeView isDesktopPanel showArchivedOnly />;
    }
    if (screen === 'new-chat') return <NewChatScreen isDesktopPanel />;
    if (screen === 'new-group') return <NewGroupScreen isDesktopPanel />;
    if (activeTab === 'updates' || screen === 'updates') {
      return <UpdatesView isDesktopPanel />;
    }
    if (activeTab === 'calls' || screen === 'calls') {
      return <CallsView isDesktopPanel />;
    }
    if (
      activeTab === 'settings' ||
      screen === 'settings' ||
      screen === 'edit-profile' ||
      screen === 'account-settings' ||
      screen === 'privacy-settings' ||
      screen === 'blocked-contacts' ||
      screen === 'chats-settings' ||
      screen === 'notifications-settings' ||
      screen === 'storage-settings' ||
      screen === 'help'
    ) {
      return <SettingsView isDesktopPanel />;
    }
    return <ChatsHomeView isDesktopPanel />;
  };

  const renderRightPane = () => {
    switch (screen) {
      case 'contact-info':
        return <ContactInfoScreen isDesktopPane />;
      case 'locked-chats':
        return <LockedChatsScreen isDesktopPane />;
      case 'global-search':
        return <GlobalSearchScreen isDesktopPane />;
      case 'message-info':
        return <MessageInfoScreen isDesktopPane />;
      case 'forward':
        return <ForwardScreen isDesktopPane />;
      case 'edit-profile':
        return <EditProfileScreen isDesktopPane />;
      case 'account-settings':
        return <AccountSettingsScreen isDesktopPane />;
      case 'privacy-settings':
        return <PrivacySettingsScreen isDesktopPane />;
      case 'blocked-contacts':
        return <BlockedContactsScreen isDesktopPane />;
      case 'chats-settings':
        return <ChatsSettingsScreen isDesktopPane />;
      case 'notifications-settings':
        return <NotificationsSettingsScreen isDesktopPane />;
      case 'storage-settings':
        return <StorageSettingsScreen isDesktopPane />;
      case 'help':
        return <HelpScreen isDesktopPane />;
      default:
        return <ConversationPane isDesktopPane />;
    }
  };

  const railBtnBase =
    'relative inline-flex items-center justify-center w-tap h-tap min-w-tap min-h-tap rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';
  const railActive = 'bg-primary-soft dark:bg-primary/25 text-primary-dark dark:text-primary';
  const railInactive =
    'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-chat-canvas dark:hover:bg-dark-incoming-bubble hover:text-light-on-surface dark:hover:text-dark-on-surface';

  return (
    <div className="grid desktop-shell-grid h-dvh-screen overflow-hidden bg-light-background dark:bg-dark-background">
      {/* Column 1: Slim Navigation Rail */}
      <nav
        aria-label="Primary navigation"
        className="flex flex-col items-center justify-between py-md bg-light-background dark:bg-dark-background border-r border-light-divider dark:border-dark-divider h-full"
      >
        <div className="flex flex-col items-center gap-lg">
          {/* Whatscraft Brand Mark */}
          <button
            type="button"
            aria-label="Whatscraft"
            onClick={() => {
              setActiveTab('chats');
              replaceScreen('chats-home');
            }}
            className="w-tap h-tap min-w-tap min-h-tap rounded-card bg-primary-dark text-light-surface flex items-center justify-center shadow-surface hover:bg-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <MessageCircle className="w-icon h-icon" aria-hidden="true" />
          </button>

          <div className="flex flex-col items-center gap-sm">
            <button
              type="button"
              aria-label="Chats"
              aria-current={activeTab === 'chats' && screen !== 'archived-chats' ? 'page' : undefined}
              onClick={() => {
                setActiveTab('chats');
                replaceScreen('chats-home');
              }}
              className={`${railBtnBase} ${
                activeTab === 'chats' && screen !== 'archived-chats' && screen !== 'new-chat'
                  ? railActive
                  : railInactive
              }`}
            >
              <MessagesSquare className="w-icon h-icon" aria-hidden="true" />
              {totalUnread > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-badge h-badge px-xs rounded-full bg-primary-dark text-light-surface">
                  <span className="text-caption-medium tabular-nums">
                    {totalUnread > 99 ? '99+' : totalUnread}
                  </span>
                </span>
              )}
            </button>

            <button
              type="button"
              aria-label="Updates"
              aria-current={activeTab === 'updates' ? 'page' : undefined}
              onClick={() => {
                setActiveTab('updates');
                replaceScreen('updates');
              }}
              className={`${railBtnBase} ${activeTab === 'updates' ? railActive : railInactive}`}
            >
              <CircleDot className="w-icon h-icon" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-label="Calls"
              aria-current={activeTab === 'calls' ? 'page' : undefined}
              onClick={() => {
                setActiveTab('calls');
                replaceScreen('calls');
              }}
              className={`${railBtnBase} ${activeTab === 'calls' ? railActive : railInactive}`}
            >
              <Phone className="w-icon h-icon" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-label="Contacts"
              onClick={() => navigate('new-chat')}
              className={`${railBtnBase} ${
                screen === 'new-chat' || screen === 'new-group' ? railActive : railInactive
              }`}
            >
              <Users className="w-icon h-icon" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-label="Archived chats"
              onClick={() => navigate('archived-chats')}
              className={`${railBtnBase} ${screen === 'archived-chats' ? railActive : railInactive}`}
            >
              <Archive className="w-icon h-icon" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center gap-sm">
          <button
            type="button"
            title="Mobile layout preview"
            aria-label="Switch to mobile layout preview"
            onClick={() => setDesktopPreviewMode('mobile')}
            className={`${railBtnBase} ${railInactive}`}
          >
            <Smartphone className="w-icon h-icon" aria-hidden="true" />
          </button>

          <button
            type="button"
            title="Toggle theme"
            aria-label="Toggle light or dark mode"
            onClick={toggleTheme}
            className={`${railBtnBase} ${railInactive}`}
          >
            {theme === 'dark' ? (
              <Sun className="w-icon h-icon" aria-hidden="true" />
            ) : (
              <Moon className="w-icon h-icon" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            aria-label="Settings"
            aria-current={activeTab === 'settings' ? 'page' : undefined}
            onClick={() => {
              setActiveTab('settings');
              replaceScreen('settings');
            }}
            className={`${railBtnBase} ${activeTab === 'settings' ? railActive : railInactive}`}
          >
            <Settings className="w-icon h-icon" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label="Edit profile"
            onClick={() => {
              setActiveTab('settings');
              navigate('edit-profile');
            }}
            className={`${railBtnBase} ${railInactive}`}
          >
            <span className="relative w-8 h-8 rounded-full bg-light-chat-canvas dark:bg-dark-incoming-bubble text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center border border-light-divider dark:border-dark-divider overflow-hidden">
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User className="w-icon-sm h-icon-sm" aria-hidden="true" />
              )}
              <span
                className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-primary border-2 border-light-background dark:border-dark-background"
                aria-hidden="true"
              />
            </span>
          </button>
        </div>
      </nav>

      {/* Column 2: Chat List / Active Tab Panel */}
      <aside
        aria-label="Workspace list"
        className="relative flex flex-col bg-light-surface dark:bg-dark-surface border-r border-light-divider dark:border-dark-divider h-full min-h-0 min-w-0 overflow-hidden"
      >
        {renderMiddlePanel()}
      </aside>

      {/* Column 3: Active Chat / Detail Pane */}
      <main className="relative flex flex-col bg-light-chat-canvas dark:bg-dark-chat-canvas h-full min-h-0 min-w-0 overflow-hidden">
        {renderRightPane()}
      </main>
    </div>
  );
};
