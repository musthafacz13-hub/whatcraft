import {
  AccountSecuritySettings,
  CallRecord,
  ChannelItem,
  Contact,
  Conversation,
  NotificationSettings,
  PrivacySettings,
  StatusUpdate,
  UserProfile,
} from '../types/whatscraft';

export const SPLASH_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDojN8Mu0GOTAG4KXMcGFnVgQxIbvUCpdxuXBsp3j_dw4E0d0cBlF00JFLMbgEgm4NJM1vBVhIJU7hzqEbaVVbFJjkz-oSz9qjG5oh5A-27_SY7jUcoHDjSkKnUvOwARKsKsOZUe06-CiDiijT_LfzRYK_kTZuVYO2PB4xusakpOHIof8oAyq6bgAnY0OKdE8HOkvYb7aSRlvVqaZUjA2PsJpTHRhA3FzZ3rhPkO-lmCCJJstPgTRnH_A';

export const COUNTRY_CODES = [
  { code: '+1', label: 'United States / Canada' },
  { code: '+44', label: 'United Kingdom' },
  { code: '+49', label: 'Germany' },
  { code: '+33', label: 'France' },
  { code: '+91', label: 'India' },
  { code: '+81', label: 'Japan' },
  { code: '+61', label: 'Australia' },
  { code: '+55', label: 'Brazil' },
  { code: '+00', label: 'International' },
];

export const INITIAL_PROFILE: UserProfile = {
  name: '',
  about: '',
  phone: '',
  countryCode: '+00',
  email: '',
};

export const INITIAL_CONTACTS: Contact[] = [];

export const INITIAL_CONVERSATIONS: Conversation[] = [];

export const INITIAL_UPDATES: StatusUpdate[] = [];

export const INITIAL_CHANNELS: ChannelItem[] = [];

export const INITIAL_CALLS: CallRecord[] = [];

export const INITIAL_PRIVACY: PrivacySettings = {
  lastSeen: 'Everyone',
  profilePhoto: 'Everyone',
  about: 'Everyone',
  readReceipts: true,
  defaultDisappearing: 'off',
  appLock: false,
};

export const INITIAL_NOTIFICATIONS: NotificationSettings = {
  conversationTones: true,
  messageAlerts: true,
  groupAlerts: true,
  callRingtone: 'Default',
  reactionNotifications: true,
};

export const INITIAL_ACCOUNT_SECURITY: AccountSecuritySettings = {
  securityNotifications: true,
  twoStepVerification: false,
  pinSet: false,
};
