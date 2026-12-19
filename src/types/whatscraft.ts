export type ThemeMode = 'light' | 'dark';

export type ScreenId =
  | 'splash'
  | 'onboarding'
  | 'login'
  | 'verify-otp'
  | 'magic-link'
  | 'google-signin'
  | 'forgot-password'
  | 'profile-setup'
  | 'chats-home'
  | 'conversation'
  | 'new-chat'
  | 'new-group'
  | 'contact-info'
  | 'updates'
  | 'calls'
  | 'settings'
  | 'edit-profile'
  | 'account-settings'
  | 'privacy-settings'
  | 'blocked-contacts'
  | 'chats-settings'
  | 'notifications-settings'
  | 'storage-settings'
  | 'help'
  | 'locked-chats'
  | 'archived-chats'
  | 'global-search'
  | 'message-info'
  | 'forward';

export type MainTab = 'chats' | 'updates' | 'calls' | 'settings';

export type ChatFilter = 'all' | 'unread' | 'groups' | 'locked';

export type MessageTickStatus = 'sent' | 'delivered' | 'read';

export type ReactionType = 'thumbs-up' | 'heart' | 'smile' | 'sparkles' | 'check' | 'flame';

export type AttachmentType = 'image' | 'document' | 'voice' | 'audio' | 'location' | 'contact';

export interface MessageAttachment {
  type: AttachmentType;
  label?: string;
  meta?: string;
  durationSeconds?: number;
  previewUrl?: string;
}

export interface ReplyQuote {
  messageId: string;
  senderLabel?: string;
  snippet?: string;
  isSkeleton?: boolean;
}

export interface MessageReaction {
  type: ReactionType;
  count: number;
  byMe: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  direction: 'incoming' | 'outgoing';
  text?: string;
  skeletonLines?: string[];
  timeLabel?: string;
  skeletonTimeWidth?: string;
  status?: MessageTickStatus;
  starred?: boolean;
  forwarded?: boolean;
  replyTo?: ReplyQuote;
  reactions?: MessageReaction[];
  attachment?: MessageAttachment;
  createdAt: number;
}

export interface SkeletonWidths {
  name: string;
  preview: string;
  time: string;
}

export interface Contact {
  id: string;
  displayName?: string;
  roleLabel: string;
  phoneLabel?: string;
  aboutLabel?: string;
  letter: string;
  isOnline: boolean;
  isBlocked: boolean;
  skeletonWidths: {
    name: string;
    about: string;
  };
}

export interface Conversation {
  id: string;
  type: 'direct' | 'group';
  title?: string;
  contactId?: string;
  memberIds?: string[];
  pinned: boolean;
  muted: boolean;
  locked: boolean;
  archived: boolean;
  unreadCount: number;
  isTyping: boolean;
  isOnline?: boolean;
  disappearingTimer: 'off' | '24h' | '7d' | '90d';
  skeletonWidths: SkeletonWidths;
  lastMessageStatus?: MessageTickStatus;
  messages: Message[];
}

export interface StatusUpdate {
  id: string;
  ownerLabel: string;
  isMine?: boolean;
  viewed: boolean;
  text?: string;
  bgTone?: 'primary' | 'surface' | 'dark';
  timeLabel?: string;
  skeletonWidths: {
    name: string;
    time: string;
  };
}

export interface ChannelItem {
  id: string;
  title?: string;
  description?: string;
  following: boolean;
  hasUnread: boolean;
  skeletonWidths: {
    name: string;
    preview: string;
    time: string;
  };
}

export interface CallRecord {
  id: string;
  contactId: string;
  direction: 'incoming' | 'outgoing' | 'missed';
  callType: 'audio' | 'video';
  timeLabel?: string;
  skeletonWidths: {
    name: string;
    time: string;
  };
}

export interface UserProfile {
  name: string;
  about: string;
  phone: string;
  countryCode: string;
  email: string;
  avatarUrl?: string;
}

export interface PrivacySettings {
  lastSeen: 'Everyone' | 'My contacts' | 'Nobody';
  profilePhoto: 'Everyone' | 'My contacts' | 'Nobody';
  about: 'Everyone' | 'My contacts' | 'Nobody';
  readReceipts: boolean;
  defaultDisappearing: 'off' | '24h' | '7d' | '90d';
  appLock: boolean;
}

export interface NotificationSettings {
  conversationTones: boolean;
  messageAlerts: boolean;
  groupAlerts: boolean;
  callRingtone: 'Default' | 'Chime' | 'Silent';
  reactionNotifications: boolean;
}

export interface AccountSecuritySettings {
  securityNotifications: boolean;
  twoStepVerification: boolean;
  pinSet: boolean;
}

export type PermissionType = 'camera' | 'microphone' | 'contacts' | 'notifications';

export interface ActiveCallSession {
  contactId: string;
  callType: 'audio' | 'video';
  status: 'ringing' | 'connected';
  startedAt: number;
  muted: boolean;
  speaker: boolean;
  videoEnabled: boolean;
}

export interface MediaPreviewState {
  mode: 'view' | 'send';
  attachmentType: 'image' | 'document' | 'camera';
  title: string;
  subtitle?: string;
  previewUrl?: string;
  conversationId?: string;
}

export interface ActiveDialog {
  id: string;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
}
