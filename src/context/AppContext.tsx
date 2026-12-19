import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ACCOUNT_SECURITY,
  INITIAL_CALLS,
  INITIAL_CHANNELS,
  INITIAL_CONTACTS,
  INITIAL_CONVERSATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PRIVACY,
  INITIAL_PROFILE,
  INITIAL_UPDATES,
} from '../data/initialState';
import {
  AccountSecuritySettings,
  ActiveCallSession,
  ActiveDialog,
  CallRecord,
  ChannelItem,
  ChatFilter,
  Contact,
  Conversation,
  MainTab,
  MediaPreviewState,
  Message,
  MessageAttachment,
  NotificationSettings,
  PermissionType,
  PrivacySettings,
  ReactionType,
  ReplyQuote,
  ScreenId,
  StatusUpdate,
  ThemeMode,
  UserProfile,
} from '../types/whatscraft';

interface PersistedState {
  theme: ThemeMode;
  isAuthenticated: boolean;
  hasSeenOnboarding: boolean;
  profile: UserProfile;
  contacts: Contact[];
  conversations: Conversation[];
  updates: StatusUpdate[];
  channels: ChannelItem[];
  calls: CallRecord[];
  privacy: PrivacySettings;
  notifications: NotificationSettings;
  accountSecurity: AccountSecuritySettings;
  grantedPermissions: PermissionType[];
  lockedPin: string;
}

const STORAGE_KEY = 'whatscraft_app_state_v1';

const DEFAULT_PERSISTED_STATE: PersistedState = {
  theme: 'light',
  isAuthenticated: false,
  hasSeenOnboarding: false,
  profile: INITIAL_PROFILE,
  contacts: INITIAL_CONTACTS,
  conversations: INITIAL_CONVERSATIONS,
  updates: INITIAL_UPDATES,
  channels: INITIAL_CHANNELS,
  calls: INITIAL_CALLS,
  privacy: INITIAL_PRIVACY,
  notifications: INITIAL_NOTIFICATIONS,
  accountSecurity: INITIAL_ACCOUNT_SECURITY,
  grantedPermissions: [],
  lockedPin: '0000',
};

function sanitizePersistedState(parsed: Partial<PersistedState>): PersistedState {
  const validContacts = Array.isArray(parsed.contacts)
    ? parsed.contacts.filter((c) => Boolean(c && typeof c.displayName === 'string' && c.displayName.trim()))
    : INITIAL_CONTACTS;
  const validContactIds = new Set(validContacts.map((c) => c.id));

  const validConversations = Array.isArray(parsed.conversations)
    ? parsed.conversations
        .map((conv) => ({
          ...conv,
          messages: Array.isArray(conv.messages)
            ? conv.messages.filter((m) => Boolean(m && (m.text || m.attachment)))
            : [],
        }))
        .filter((conv) => {
          const hasTitle = Boolean(conv.title && conv.title.trim());
          const hasRealContact = Boolean(conv.contactId && validContactIds.has(conv.contactId));
          return hasTitle || hasRealContact || conv.messages.length > 0;
        })
    : INITIAL_CONVERSATIONS;

  const validUpdates = Array.isArray(parsed.updates)
    ? parsed.updates.filter((u) => Boolean(u && typeof u.text === 'string' && u.text.trim()))
    : INITIAL_UPDATES;

  const validChannels = Array.isArray(parsed.channels)
    ? parsed.channels.filter((ch) => Boolean(ch && typeof ch.title === 'string' && ch.title.trim()))
    : INITIAL_CHANNELS;

  const validCalls = Array.isArray(parsed.calls)
    ? parsed.calls.filter((call) => Boolean(call && validContactIds.has(call.contactId) && call.timeLabel))
    : INITIAL_CALLS;

  return {
    theme: parsed.theme === 'dark' ? 'dark' : 'light',
    isAuthenticated: Boolean(parsed.isAuthenticated),
    hasSeenOnboarding: Boolean(parsed.hasSeenOnboarding),
    profile: { ...INITIAL_PROFILE, ...(parsed.profile || {}) },
    contacts: validContacts,
    conversations: validConversations,
    updates: validUpdates,
    channels: validChannels,
    calls: validCalls,
    privacy: { ...INITIAL_PRIVACY, ...(parsed.privacy || {}) },
    notifications: { ...INITIAL_NOTIFICATIONS, ...(parsed.notifications || {}) },
    accountSecurity: { ...INITIAL_ACCOUNT_SECURITY, ...(parsed.accountSecurity || {}) },
    grantedPermissions: Array.isArray(parsed.grantedPermissions) ? parsed.grantedPermissions : [],
    lockedPin: typeof parsed.lockedPin === 'string' ? parsed.lockedPin : '0000',
  };
}

function readPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return sanitizePersistedState(JSON.parse(raw) as Partial<PersistedState>);
    }
  } catch {
    // Fallback to clean initial state
  }
  return DEFAULT_PERSISTED_STATE;
}

interface AppContextValue {
  isLoading: boolean;
  refreshSync: () => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;

  desktopPreviewMode: 'auto' | 'mobile';
  setDesktopPreviewMode: (mode: 'auto' | 'mobile') => void;

  screen: ScreenId;
  history: ScreenId[];
  navigate: (to: ScreenId) => void;
  replaceScreen: (to: ScreenId) => void;
  goBack: () => void;

  isAuthenticated: boolean;
  hasSeenOnboarding: boolean;
  completeOnboarding: () => void;
  completeAuth: (skipProfile?: boolean) => void;
  logout: () => void;
  deleteAccount: () => void;

  pendingAuthPhone: string;
  setPendingAuthPhone: (phone: string) => void;
  pendingAuthCountryCode: string;
  setPendingAuthCountryCode: (code: string) => void;
  pendingAuthEmail: string;
  setPendingAuthEmail: (email: string) => void;

  activeTab: MainTab;
  setActiveTab: (tab: MainTab) => void;
  chatFilter: ChatFilter;
  setChatFilter: (filter: ChatFilter) => void;

  profile: UserProfile;
  updateProfile: (patch: Partial<UserProfile>) => void;

  contacts: Contact[];
  conversations: Conversation[];
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
  openConversation: (id: string) => void;
  createOrOpenDirectChat: (contactId: string) => void;
  createGroupChat: (title: string, memberIds: string[]) => void;
  createContact: (displayName: string, phoneLabel: string, aboutLabel: string) => Contact;
  getContactById: (id?: string) => Contact | undefined;

  sendMessage: (
    conversationId: string,
    payload: {
      text?: string;
      attachment?: MessageAttachment;
      replyTo?: ReplyQuote;
      forwarded?: boolean;
    }
  ) => void;
  toggleReaction: (conversationId: string, messageId: string, type: ReactionType) => void;
  toggleStarMessage: (conversationId: string, messageId: string) => void;
  deleteMessage: (conversationId: string, messageId: string) => void;
  forwardMessageToConversations: (message: Message, targetConvIds: string[]) => void;
  clearConversation: (conversationId: string) => void;

  togglePinConversation: (conversationId: string) => void;
  toggleMuteConversation: (conversationId: string) => void;
  toggleLockConversation: (conversationId: string) => void;
  toggleArchiveConversation: (conversationId: string) => void;
  archiveAllChats: () => void;
  clearAllChats: () => void;
  setDisappearingTimer: (conversationId: string, timer: Conversation['disappearingTimer']) => void;
  toggleBlockContact: (contactId: string) => void;

  lockedUnlocked: boolean;
  setLockedUnlocked: (v: boolean) => void;
  lockedPin: string;
  setLockedPin: (pin: string) => void;

  updates: StatusUpdate[];
  addMyStatus: (text: string, bgTone?: StatusUpdate['bgTone']) => void;
  markStatusViewed: (statusId: string) => void;

  channels: ChannelItem[];
  toggleFollowChannel: (channelId: string) => void;

  calls: CallRecord[];
  activeCall: ActiveCallSession | null;
  startCall: (contactId: string, callType: 'audio' | 'video') => void;
  updateActiveCall: (patch: Partial<ActiveCallSession>) => void;
  endCall: () => void;

  privacy: PrivacySettings;
  updatePrivacy: (patch: Partial<PrivacySettings>) => void;
  notifications: NotificationSettings;
  updateNotifications: (patch: Partial<NotificationSettings>) => void;
  accountSecurity: AccountSecuritySettings;
  updateAccountSecurity: (patch: Partial<AccountSecuritySettings>) => void;

  attachmentSheetOpen: boolean;
  setAttachmentSheetOpen: (open: boolean) => void;
  actionMessage: Message | null;
  setActionMessage: (msg: Message | null) => void;
  replyingToMessage: Message | null;
  setReplyingToMessage: (msg: Message | null) => void;
  forwardingMessage: Message | null;
  setForwardingMessage: (msg: Message | null) => void;
  inspectedMessage: Message | null;
  setInspectedMessage: (msg: Message | null) => void;
  mediaPreview: MediaPreviewState | null;
  setMediaPreview: (media: MediaPreviewState | null) => void;

  activeDialog: ActiveDialog | null;
  openDialog: (dialog: Omit<ActiveDialog, 'id'>) => void;
  closeDialog: () => void;

  pendingPermission: { type: PermissionType; onAllow: () => void } | null;
  requestPermission: (type: PermissionType, onAllow: () => void) => void;
  resolvePermission: (allow: boolean) => void;

  toast: string | null;
  showToast: (msg: string) => void;

  connectionError: boolean;
  setConnectionError: (err: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasHydrated, setHasHydrated] = useState<boolean>(false);

  const [theme, setThemeState] = useState<ThemeMode>(DEFAULT_PERSISTED_STATE.theme);
  const [desktopPreviewMode, setDesktopPreviewMode] = useState<'auto' | 'mobile'>('auto');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    DEFAULT_PERSISTED_STATE.isAuthenticated
  );
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean>(
    DEFAULT_PERSISTED_STATE.hasSeenOnboarding
  );

  const [screen, setScreen] = useState<ScreenId>('splash');
  const [history, setHistory] = useState<ScreenId[]>([]);

  const [pendingAuthPhone, setPendingAuthPhone] = useState<string>('');
  const [pendingAuthCountryCode, setPendingAuthCountryCode] = useState<string>(
    INITIAL_PROFILE.countryCode || '+00'
  );
  const [pendingAuthEmail, setPendingAuthEmail] = useState<string>('');

  const [activeTab, setActiveTab] = useState<MainTab>('chats');
  const [chatFilter, setChatFilter] = useState<ChatFilter>('all');

  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PERSISTED_STATE.profile);
  const [contacts, setContacts] = useState<Contact[]>(DEFAULT_PERSISTED_STATE.contacts);
  const [conversations, setConversations] = useState<Conversation[]>(
    DEFAULT_PERSISTED_STATE.conversations
  );
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);

  const [lockedUnlocked, setLockedUnlocked] = useState<boolean>(false);
  const [lockedPin, setLockedPin] = useState<string>(DEFAULT_PERSISTED_STATE.lockedPin);

  const [updates, setUpdates] = useState<StatusUpdate[]>(DEFAULT_PERSISTED_STATE.updates);
  const [channels, setChannels] = useState<ChannelItem[]>(DEFAULT_PERSISTED_STATE.channels);
  const [calls, setCalls] = useState<CallRecord[]>(DEFAULT_PERSISTED_STATE.calls);
  const [activeCall, setActiveCall] = useState<ActiveCallSession | null>(null);

  const [privacy, setPrivacy] = useState<PrivacySettings>(DEFAULT_PERSISTED_STATE.privacy);
  const [notifications, setNotifications] = useState<NotificationSettings>(
    DEFAULT_PERSISTED_STATE.notifications
  );
  const [accountSecurity, setAccountSecurity] = useState<AccountSecuritySettings>(
    DEFAULT_PERSISTED_STATE.accountSecurity
  );
  const [grantedPermissions, setGrantedPermissions] = useState<PermissionType[]>(
    DEFAULT_PERSISTED_STATE.grantedPermissions
  );

  const [attachmentSheetOpen, setAttachmentSheetOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState<Message | null>(null);
  const [replyingToMessage, setReplyingToMessage] = useState<Message | null>(null);
  const [forwardingMessage, setForwardingMessage] = useState<Message | null>(null);
  const [inspectedMessage, setInspectedMessage] = useState<Message | null>(null);
  const [mediaPreview, setMediaPreview] = useState<MediaPreviewState | null>(null);
  const [activeDialog, setActiveDialog] = useState<ActiveDialog | null>(null);
  const [pendingPermission, setPendingPermission] = useState<{
    type: PermissionType;
    onAllow: () => void;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState<boolean>(false);

  // Genuine asynchronous hydration lifecycle so loading skeletons show briefly and always clear cleanly
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      try {
        const hydrated = readPersistedState();
        if (cancelled) return;
        setThemeState(hydrated.theme);
        setIsAuthenticated(hydrated.isAuthenticated);
        setHasSeenOnboarding(hydrated.hasSeenOnboarding);
        setProfile(hydrated.profile);
        setPendingAuthPhone(hydrated.profile.phone || '');
        setPendingAuthCountryCode(hydrated.profile.countryCode || '+00');
        setPendingAuthEmail(hydrated.profile.email || '');
        setContacts(hydrated.contacts);
        setConversations(hydrated.conversations);
        setActiveConversationId(hydrated.conversations[0]?.id ?? null);
        setUpdates(hydrated.updates);
        setChannels(hydrated.channels);
        setCalls(hydrated.calls);
        setPrivacy(hydrated.privacy);
        setNotifications(hydrated.notifications);
        setAccountSecurity(hydrated.accountSecurity);
        setGrantedPermissions(hydrated.grantedPermissions);
        setLockedPin(hydrated.lockedPin);
      } finally {
        if (!cancelled) {
          setHasHydrated(true);
          setIsLoading(false);
        }
      }
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Persist to localStorage only after initial hydration completes
  useEffect(() => {
    if (!hasHydrated) return;
    try {
      const payload: PersistedState = {
        theme,
        isAuthenticated,
        hasSeenOnboarding,
        profile,
        contacts,
        conversations,
        updates,
        channels,
        calls,
        privacy,
        notifications,
        accountSecurity,
        grantedPermissions,
        lockedPin,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    hasHydrated,
    theme,
    isAuthenticated,
    hasSeenOnboarding,
    profile,
    contacts,
    conversations,
    updates,
    channels,
    calls,
    privacy,
    notifications,
    accountSecurity,
    grantedPermissions,
    lockedPin,
  ]);

  // Auto-advance active call from ringing -> connected after 2s
  useEffect(() => {
    if (!activeCall || activeCall.status !== 'ringing') return;
    const timer = window.setTimeout(() => {
      setActiveCall((prev) =>
        prev ? { ...prev, status: 'connected', startedAt: Date.now() } : null
      );
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [activeCall]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 2600);
  }, []);

  const refreshSync = useCallback(() => {
    setIsLoading(true);
    setConnectionError(false);
    window.setTimeout(() => {
      try {
        const hydrated = readPersistedState();
        setContacts(hydrated.contacts);
        setConversations(hydrated.conversations);
        setUpdates(hydrated.updates);
        setChannels(hydrated.channels);
        setCalls(hydrated.calls);
      } finally {
        setIsLoading(false);
        showToast('Conversations synced');
      }
    }, 240);
  }, [showToast]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const navigate = useCallback(
    (to: ScreenId) => {
      setHistory((prev) => [...prev, screen]);
      setScreen(to);
    },
    [screen]
  );

  const replaceScreen = useCallback((to: ScreenId) => {
    setHistory([]);
    setScreen(to);
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) {
        setScreen(isAuthenticated ? 'chats-home' : 'login');
        return [];
      }
      const next = [...prev];
      const last = next.pop()!;
      setScreen(last);
      return next;
    });
  }, [isAuthenticated]);

  const completeOnboarding = useCallback(() => {
    setHasSeenOnboarding(true);
    replaceScreen('login');
  }, [replaceScreen]);

  const completeAuth = useCallback(
    (skipProfile = false) => {
      setIsAuthenticated(true);
      setProfile((prev) => ({
        ...prev,
        phone: pendingAuthPhone || prev.phone,
        countryCode: pendingAuthCountryCode || prev.countryCode,
        email: pendingAuthEmail || prev.email,
      }));
      setActiveTab('chats');
      replaceScreen(skipProfile ? 'chats-home' : 'profile-setup');
    },
    [pendingAuthPhone, pendingAuthCountryCode, pendingAuthEmail, replaceScreen]
  );

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    setLockedUnlocked(false);
    setActiveDialog(null);
    replaceScreen('login');
    showToast('Signed out of Whatscraft');
  }, [replaceScreen, showToast]);

  const deleteAccount = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setIsAuthenticated(false);
    setHasSeenOnboarding(false);
    setProfile(INITIAL_PROFILE);
    setContacts(INITIAL_CONTACTS);
    setConversations(INITIAL_CONVERSATIONS);
    setUpdates(INITIAL_UPDATES);
    setChannels(INITIAL_CHANNELS);
    setCalls(INITIAL_CALLS);
    setPrivacy(INITIAL_PRIVACY);
    setNotifications(INITIAL_NOTIFICATIONS);
    setAccountSecurity(INITIAL_ACCOUNT_SECURITY);
    setActiveDialog(null);
    replaceScreen('onboarding');
    showToast('Account deleted');
  }, [replaceScreen, showToast]);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const getContactById = useCallback(
    (id?: string) => contacts.find((c) => c.id === id),
    [contacts]
  );

  const openConversation = useCallback(
    (id: string) => {
      setActiveConversationId(id);
      setConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c))
      );
      setReplyingToMessage(null);
      setAttachmentSheetOpen(false);
      setActionMessage(null);
      if (screen !== 'conversation') {
        navigate('conversation');
      }
    },
    [navigate, screen]
  );

  const createOrOpenDirectChat = useCallback(
    (contactId: string) => {
      const existing = conversations.find(
        (c) => c.type === 'direct' && c.contactId === contactId
      );
      if (existing) {
        openConversation(existing.id);
        return;
      }
      const contact = contacts.find((c) => c.id === contactId);
      const newConv: Conversation = {
        id: `conv-${Date.now()}`,
        type: 'direct',
        contactId,
        title: contact?.displayName,
        pinned: false,
        muted: false,
        locked: false,
        archived: false,
        unreadCount: 0,
        isTyping: false,
        isOnline: contact?.isOnline ?? false,
        disappearingTimer: privacy.defaultDisappearing,
        skeletonWidths: { name: contact?.skeletonWidths.name || 'w-28', preview: 'w-40', time: 'w-10' },
        messages: [],
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveConversationId(newConv.id);
      setActiveTab('chats');
      replaceScreen('conversation');
    },
    [contacts, conversations, openConversation, privacy.defaultDisappearing, replaceScreen]
  );

  const createGroupChat = useCallback(
    (title: string, memberIds: string[]) => {
      const trimmed = title.trim();
      const newGroup: Conversation = {
        id: `group-${Date.now()}`,
        type: 'group',
        title: trimmed || 'New Group',
        memberIds,
        pinned: false,
        muted: false,
        locked: false,
        archived: false,
        unreadCount: 0,
        isTyping: false,
        disappearingTimer: privacy.defaultDisappearing,
        skeletonWidths: { name: 'w-32', preview: 'w-44', time: 'w-10' },
        messages: [],
      };
      setConversations((prev) => [newGroup, ...prev]);
      setActiveConversationId(newGroup.id);
      setActiveTab('chats');
      replaceScreen('conversation');
      showToast('Group created');
    },
    [privacy.defaultDisappearing, replaceScreen, showToast]
  );

  const createContact = useCallback(
    (displayName: string, phoneLabel: string, aboutLabel: string): Contact => {
      const cleanName = displayName.trim() || `Contact ${contacts.length + 1}`;
      const letter = cleanName.charAt(0).toUpperCase().match(/[A-Z]/)
        ? cleanName.charAt(0).toUpperCase()
        : 'A';
      const newContact: Contact = {
        id: `contact-${Date.now()}`,
        displayName: cleanName,
        roleLabel: cleanName,
        phoneLabel: phoneLabel.trim() || undefined,
        aboutLabel: aboutLabel.trim() || undefined,
        letter,
        isOnline: true,
        isBlocked: false,
        skeletonWidths: { name: 'w-32', about: 'w-40' },
      };
      setContacts((prev) => [...prev, newContact]);
      showToast('Contact saved');
      return newContact;
    },
    [contacts.length, showToast]
  );

  const sendMessage = useCallback(
    (
      conversationId: string,
      payload: {
        text?: string;
        attachment?: MessageAttachment;
        replyTo?: ReplyQuote;
        forwarded?: boolean;
      }
    ) => {
      const now = Date.now();
      const timeLabel = new Date(now).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      const newMsg: Message = {
        id: `msg-${now}-${Math.random().toString(36).slice(2, 6)}`,
        conversationId,
        direction: 'outgoing',
        text: payload.text,
        attachment: payload.attachment,
        replyTo: payload.replyTo,
        forwarded: payload.forwarded,
        timeLabel,
        status: 'sent',
        createdAt: now,
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                messages: [...c.messages, newMsg],
                lastMessageStatus: 'sent',
              }
            : c
        )
      );
      setReplyingToMessage(null);

      // Simulate delivery & read receipt progression cleanly
      window.setTimeout(() => {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  lastMessageStatus: 'delivered',
                  messages: c.messages.map((m) =>
                    m.id === newMsg.id ? { ...m, status: 'delivered' } : m
                  ),
                }
              : c
          )
        );
      }, 650);

      if (privacy.readReceipts) {
        window.setTimeout(() => {
          setConversations((prev) =>
            prev.map((c) =>
              c.id === conversationId
                ? {
                    ...c,
                    lastMessageStatus: 'read',
                    messages: c.messages.map((m) =>
                      m.id === newMsg.id ? { ...m, status: 'read' } : m
                    ),
                  }
                : c
            )
          );
        }, 1600);
      }
    },
    [privacy.readReceipts]
  );

  const toggleReaction = useCallback(
    (conversationId: string, messageId: string, type: ReactionType) => {
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== conversationId) return c;
          return {
            ...c,
            messages: c.messages.map((m) => {
              if (m.id !== messageId) return m;
              const existing = m.reactions || [];
              const found = existing.find((r) => r.type === type);
              let next: typeof existing;
              if (found) {
                if (found.byMe) {
                  next =
                    found.count > 1
                      ? existing.map((r) =>
                          r.type === type ? { ...r, count: r.count - 1, byMe: false } : r
                        )
                      : existing.filter((r) => r.type !== type);
                } else {
                  next = existing.map((r) =>
                    r.type === type ? { ...r, count: r.count + 1, byMe: true } : r
                  );
                }
              } else {
                next = [...existing, { type, count: 1, byMe: true }];
              }
              return { ...m, reactions: next };
            }),
          };
        })
      );
      setActionMessage(null);
    },
    []
  );

  const toggleStarMessage = useCallback(
    (conversationId: string, messageId: string) => {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === messageId ? { ...m, starred: !m.starred } : m
                ),
              }
            : c
        )
      );
      setActionMessage(null);
      showToast('Updated starred message');
    },
    [showToast]
  );

  const deleteMessage = useCallback(
    (conversationId: string, messageId: string) => {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? { ...c, messages: c.messages.filter((m) => m.id !== messageId) }
            : c
        )
      );
      setActionMessage(null);
      showToast('Message deleted');
    },
    [showToast]
  );

  const forwardMessageToConversations = useCallback(
    (message: Message, targetConvIds: string[]) => {
      targetConvIds.forEach((cid) => {
        sendMessage(cid, {
          text: message.text || (message.skeletonLines ? 'Forwarded message' : undefined),
          attachment: message.attachment,
          forwarded: true,
        });
      });
      setForwardingMessage(null);
      showToast(`Forwarded to ${targetConvIds.length} chat${targetConvIds.length > 1 ? 's' : ''}`);
    },
    [sendMessage, showToast]
  );

  const clearConversation = useCallback(
    (conversationId: string) => {
      setConversations((prev) =>
        prev.map((c) => (c.id === conversationId ? { ...c, messages: [] } : c))
      );
      showToast('Messages cleared');
    },
    [showToast]
  );

  const togglePinConversation = useCallback((conversationId: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === conversationId ? { ...c, pinned: !c.pinned } : c))
    );
  }, []);

  const toggleMuteConversation = useCallback(
    (conversationId: string) => {
      setConversations((prev) =>
        prev.map((c) => (c.id === conversationId ? { ...c, muted: !c.muted } : c))
      );
      showToast('Notification setting updated');
    },
    [showToast]
  );

  const toggleLockConversation = useCallback(
    (conversationId: string) => {
      setConversations((prev) =>
        prev.map((c) => (c.id === conversationId ? { ...c, locked: !c.locked } : c))
      );
      showToast('Chat lock updated');
    },
    [showToast]
  );

  const toggleArchiveConversation = useCallback(
    (conversationId: string) => {
      setConversations((prev) =>
        prev.map((c) => (c.id === conversationId ? { ...c, archived: !c.archived } : c))
      );
      showToast('Archive updated');
    },
    [showToast]
  );

  const archiveAllChats = useCallback(() => {
    setConversations((prev) => prev.map((c) => ({ ...c, archived: true })));
    showToast('All chats archived');
  }, [showToast]);

  const clearAllChats = useCallback(() => {
    setConversations((prev) => prev.map((c) => ({ ...c, messages: [] })));
    showToast('All chat histories cleared');
  }, [showToast]);

  const setDisappearingTimer = useCallback(
    (conversationId: string, timer: Conversation['disappearingTimer']) => {
      setConversations((prev) =>
        prev.map((c) => (c.id === conversationId ? { ...c, disappearingTimer: timer } : c))
      );
      showToast(`Disappearing messages: ${timer === 'off' ? 'Off' : timer}`);
    },
    [showToast]
  );

  const toggleBlockContact = useCallback(
    (contactId: string) => {
      setContacts((prev) =>
        prev.map((c) => (c.id === contactId ? { ...c, isBlocked: !c.isBlocked } : c))
      );
      showToast('Block list updated');
    },
    [showToast]
  );

  const addMyStatus = useCallback(
    (text: string, bgTone: StatusUpdate['bgTone'] = 'primary') => {
      const nowLabel = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      const newStatus: StatusUpdate = {
        id: `st-mine-${Date.now()}`,
        ownerLabel: profile.name || 'My status',
        isMine: true,
        viewed: false,
        text: text.trim(),
        bgTone,
        timeLabel: nowLabel,
        skeletonWidths: { name: 'w-28', time: 'w-16' },
      };
      setUpdates((prev) => [newStatus, ...prev]);
      showToast('Status update posted');
    },
    [profile.name, showToast]
  );

  const markStatusViewed = useCallback((statusId: string) => {
    setUpdates((prev) =>
      prev.map((s) => (s.id === statusId ? { ...s, viewed: true } : s))
    );
  }, []);

  const toggleFollowChannel = useCallback((channelId: string) => {
    setChannels((prev) =>
      prev.map((ch) =>
        ch.id === channelId ? { ...ch, following: !ch.following, hasUnread: false } : ch
      )
    );
  }, []);

  const startCall = useCallback(
    (contactId: string, callType: 'audio' | 'video') => {
      const runCall = () => {
        const nowLabel = new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });
        const newRecord: CallRecord = {
          id: `call-${Date.now()}`,
          contactId,
          direction: 'outgoing',
          callType,
          timeLabel: nowLabel,
          skeletonWidths: { name: 'w-32', time: 'w-20' },
        };
        setCalls((prev) => [newRecord, ...prev]);
        setActiveCall({
          contactId,
          callType,
          status: 'ringing',
          startedAt: Date.now(),
          muted: false,
          speaker: false,
          videoEnabled: callType === 'video',
        });
      };

      const neededPermission: PermissionType = callType === 'video' ? 'camera' : 'microphone';
      if (!grantedPermissions.includes(neededPermission)) {
        setPendingPermission({ type: neededPermission, onAllow: runCall });
      } else {
        runCall();
      }
    },
    [grantedPermissions]
  );

  const updateActiveCall = useCallback((patch: Partial<ActiveCallSession>) => {
    setActiveCall((prev) => (prev ? { ...prev, ...patch } : null));
  }, []);

  const endCall = useCallback(() => {
    setActiveCall(null);
    showToast('Call ended');
  }, [showToast]);

  const updatePrivacy = useCallback((patch: Partial<PrivacySettings>) => {
    setPrivacy((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateNotifications = useCallback((patch: Partial<NotificationSettings>) => {
    setNotifications((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateAccountSecurity = useCallback((patch: Partial<AccountSecuritySettings>) => {
    setAccountSecurity((prev) => ({ ...prev, ...patch }));
  }, []);

  const openDialog = useCallback((dialog: Omit<ActiveDialog, 'id'>) => {
    setActiveDialog({ ...dialog, id: `dlg-${Date.now()}` });
  }, []);

  const closeDialog = useCallback(() => {
    setActiveDialog(null);
  }, []);

  const requestPermission = useCallback(
    (type: PermissionType, onAllow: () => void) => {
      if (grantedPermissions.includes(type)) {
        onAllow();
      } else {
        setPendingPermission({ type, onAllow });
      }
    },
    [grantedPermissions]
  );

  const resolvePermission = useCallback(
    (allow: boolean) => {
      if (!pendingPermission) return;
      const { type, onAllow } = pendingPermission;
      setPendingPermission(null);
      if (allow) {
        setGrantedPermissions((prev) => (prev.includes(type) ? prev : [...prev, type]));
        onAllow();
      } else {
        showToast('Permission denied');
      }
    },
    [pendingPermission, showToast]
  );

  return (
    <AppContext.Provider
      value={{
        isLoading,
        refreshSync,
        theme,
        setTheme,
        toggleTheme,
        desktopPreviewMode,
        setDesktopPreviewMode,
        screen,
        history,
        navigate,
        replaceScreen,
        goBack,
        isAuthenticated,
        hasSeenOnboarding,
        completeOnboarding,
        completeAuth,
        logout,
        deleteAccount,
        pendingAuthPhone,
        setPendingAuthPhone,
        pendingAuthCountryCode,
        setPendingAuthCountryCode,
        pendingAuthEmail,
        setPendingAuthEmail,
        activeTab,
        setActiveTab,
        chatFilter,
        setChatFilter,
        profile,
        updateProfile,
        contacts,
        conversations,
        activeConversationId,
        setActiveConversationId,
        openConversation,
        createOrOpenDirectChat,
        createGroupChat,
        createContact,
        getContactById,
        sendMessage,
        toggleReaction,
        toggleStarMessage,
        deleteMessage,
        forwardMessageToConversations,
        clearConversation,
        togglePinConversation,
        toggleMuteConversation,
        toggleLockConversation,
        toggleArchiveConversation,
        archiveAllChats,
        clearAllChats,
        setDisappearingTimer,
        toggleBlockContact,
        lockedUnlocked,
        setLockedUnlocked,
        lockedPin,
        setLockedPin,
        updates,
        addMyStatus,
        markStatusViewed,
        channels,
        toggleFollowChannel,
        calls,
        activeCall,
        startCall,
        updateActiveCall,
        endCall,
        privacy,
        updatePrivacy,
        notifications,
        updateNotifications,
        accountSecurity,
        updateAccountSecurity,
        attachmentSheetOpen,
        setAttachmentSheetOpen,
        actionMessage,
        setActionMessage,
        replyingToMessage,
        setReplyingToMessage,
        forwardingMessage,
        setForwardingMessage,
        inspectedMessage,
        setInspectedMessage,
        mediaPreview,
        setMediaPreview,
        activeDialog,
        openDialog,
        closeDialog,
        pendingPermission,
        requestPermission,
        resolvePermission,
        toast,
        showToast,
        connectionError,
        setConnectionError,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
