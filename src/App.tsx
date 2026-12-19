import React from 'react';
import { Monitor } from 'lucide-react';
import { ForgotPasswordScreen } from './components/auth/ForgotPasswordScreen';
import { GoogleSignInScreen } from './components/auth/GoogleSignInScreen';
import { LoginScreen } from './components/auth/LoginScreen';
import { MagicLinkScreen } from './components/auth/MagicLinkScreen';
import { OnboardingScreen } from './components/auth/OnboardingScreen';
import { ProfileSetupScreen } from './components/auth/ProfileSetupScreen';
import { SplashScreen } from './components/auth/SplashScreen';
import { VerifyOtpScreen } from './components/auth/VerifyOtpScreen';
import { ActiveCallOverlay, CallsView } from './components/calls/CallsView';
import { AttachmentSheet } from './components/chats/AttachmentSheet';
import { ChatsHomeView } from './components/chats/ChatsHomeView';
import { ContactInfoScreen } from './components/chats/ContactInfoScreen';
import { ConversationPane } from './components/chats/ConversationPane';
import { ForwardScreen } from './components/chats/ForwardModal';
import { GlobalSearchScreen } from './components/chats/GlobalSearchScreen';
import { LockedChatsScreen } from './components/chats/LockedChatsScreen';
import { MediaViewerModal } from './components/chats/MediaViewerModal';
import { MessageActionsOverlay } from './components/chats/MessageActionsOverlay';
import { MessageInfoScreen } from './components/chats/MessageInfoScreen';
import { NewChatScreen } from './components/chats/NewChatScreen';
import { NewGroupScreen } from './components/chats/NewGroupScreen';
import { GlobalOverlays } from './components/common/Dialogs';
import { Button } from './components/common/UI';
import { DesktopShell } from './components/layout/DesktopShell';
import {
  AccountSettingsScreen,
  BlockedContactsScreen,
  ChatsSettingsScreen,
  EditProfileScreen,
  HelpScreen,
  NotificationsSettingsScreen,
  PrivacySettingsScreen,
  StorageSettingsScreen,
} from './components/settings/SettingsSubScreens';
import { SettingsView } from './components/settings/SettingsView';
import { UpdatesView } from './components/updates/UpdatesView';
import { AppProvider, useApp } from './context/AppContext';

const AUTH_SCREENS = new Set([
  'splash',
  'onboarding',
  'login',
  'verify-otp',
  'magic-link',
  'google-signin',
  'forgot-password',
  'profile-setup',
]);

const AppRouter: React.FC = () => {
  const { screen, desktopPreviewMode, setDesktopPreviewMode } = useApp();

  const renderMobileScreen = (containedFrame = false) => {
    switch (screen) {
      case 'splash':
        return <SplashScreen />;
      case 'onboarding':
        return <OnboardingScreen />;
      case 'login':
        return <LoginScreen />;
      case 'verify-otp':
        return <VerifyOtpScreen />;
      case 'magic-link':
        return <MagicLinkScreen />;
      case 'google-signin':
        return <GoogleSignInScreen />;
      case 'forgot-password':
        return <ForgotPasswordScreen />;
      case 'profile-setup':
        return <ProfileSetupScreen />;
      case 'chats-home':
        return <ChatsHomeView isContainedFrame={containedFrame} />;
      case 'archived-chats':
        return <ChatsHomeView isContainedFrame={containedFrame} showArchivedOnly />;
      case 'conversation':
        return <ConversationPane />;
      case 'new-chat':
        return <NewChatScreen />;
      case 'new-group':
        return <NewGroupScreen />;
      case 'contact-info':
        return <ContactInfoScreen />;
      case 'updates':
        return <UpdatesView />;
      case 'calls':
        return <CallsView />;
      case 'settings':
        return <SettingsView />;
      case 'edit-profile':
        return <EditProfileScreen />;
      case 'account-settings':
        return <AccountSettingsScreen />;
      case 'privacy-settings':
        return <PrivacySettingsScreen />;
      case 'blocked-contacts':
        return <BlockedContactsScreen />;
      case 'chats-settings':
        return <ChatsSettingsScreen />;
      case 'notifications-settings':
        return <NotificationsSettingsScreen />;
      case 'storage-settings':
        return <StorageSettingsScreen />;
      case 'help':
        return <HelpScreen />;
      case 'locked-chats':
        return <LockedChatsScreen />;
      case 'global-search':
        return <GlobalSearchScreen />;
      case 'message-info':
        return <MessageInfoScreen />;
      case 'forward':
        return <ForwardScreen />;
      default:
        return <ChatsHomeView />;
    }
  };

  const isAuthScreen = AUTH_SCREENS.has(screen);

  return (
    <>
      {isAuthScreen ? (
        renderMobileScreen()
      ) : desktopPreviewMode === 'mobile' ? (
        <div className="min-h-dvh-screen bg-light-background dark:bg-dark-background flex flex-col items-center justify-center md:py-md">
          <div className="hidden md:flex items-center justify-between w-full max-w-phone mb-sm px-xs">
            <span className="text-caption-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Mobile layout preview
            </span>
            <Button
              variant="outline"
              size="tap"
              onClick={() => setDesktopPreviewMode('auto')}
            >
              <Monitor className="w-icon-sm h-icon-sm text-primary-dark dark:text-primary" aria-hidden="true" />
              <span className="text-caption-medium text-primary-dark dark:text-primary">
                Desktop layout
              </span>
            </Button>
          </div>
          <div className="w-full h-dvh-screen md:max-w-phone md:h-phone-frame md:rounded-card md:border md:border-light-divider md:dark:border-dark-divider md:shadow-elevated overflow-hidden relative flex flex-col">
            {renderMobileScreen(true)}
          </div>
        </div>
      ) : (
        <>
          <div className="hidden md:block">
            <DesktopShell />
          </div>
          <div className="block md:hidden h-dvh-screen overflow-hidden flex flex-col">
            {renderMobileScreen(true)}
          </div>
        </>
      )}

      {/* Global Interactive Overlays & Modals */}
      <AttachmentSheet />
      <MessageActionsOverlay />
      <MediaViewerModal />
      <ActiveCallOverlay />
      <GlobalOverlays />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
