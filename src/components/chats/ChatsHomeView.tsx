import React, { useState } from 'react';
import {
  Archive,
  Camera,
  Check,
  CheckCheck,
  ChevronRight,
  EllipsisVertical,
  Lock,
  MessageSquarePlus,
  Pin,
  SquarePen,
  Users,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ChatFilter, Conversation } from '../../types/whatscraft';
import { Avatar } from '../common/Avatar';
import { BottomNav } from '../common/BottomNav';
import { ConnectionErrorBanner, EmptyStateCard } from '../common/Dialogs';
import { SkeletonBar } from '../common/SkeletonText';
import { AppBar, Button, ListRow, SearchInput } from '../common/UI';

interface ChatsHomeViewProps {
  isDesktopPanel?: boolean;
  showArchivedOnly?: boolean;
}

export const ChatsHomeView: React.FC<ChatsHomeViewProps> = ({
  isDesktopPanel = false,
  showArchivedOnly = false,
}) => {
  const {
    conversations,
    activeConversationId,
    openConversation,
    chatFilter,
    setChatFilter,
    getContactById,
    navigate,
    goBack,
    requestPermission,
    setMediaPreview,
    lockedUnlocked,
    connectionError,
    setConnectionError,
    showToast,
    toggleTheme,
    theme,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const visibleConversations = conversations
    .filter((c) => (showArchivedOnly ? c.archived : !c.archived))
    .filter((c) => {
      if (showArchivedOnly) return true;
      if (chatFilter === 'locked') return c.locked;
      if (c.locked) return false;
      if (chatFilter === 'unread') return c.unreadCount > 0;
      if (chatFilter === 'groups') return c.type === 'group';
      return true;
    })
    .filter((c) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const contact = getContactById(c.contactId);
      const label = (c.title || contact?.displayName || contact?.roleLabel || 'Group').toLowerCase();
      const msgMatch = c.messages.some((m) => m.text?.toLowerCase().includes(q));
      return label.includes(q) || msgMatch;
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  const archivedCount = conversations.filter((c) => c.archived).length;
  const lockedCount = conversations.filter((c) => c.locked).length;

  const handleCameraClick = () => {
    requestPermission('camera', () => {
      setMediaPreview({
        mode: 'send',
        attachmentType: 'camera',
        title: 'Camera capture',
        subtitle: 'Preview before sending to active chat',
        conversationId: activeConversationId || conversations[0]?.id,
      });
    });
  };

  const renderConversationRow = (conv: Conversation) => {
    const contact = getContactById(conv.contactId);
    const isSelected = isDesktopPanel && activeConversationId === conv.id;
    const lastMsg = conv.messages[conv.messages.length - 1];
    const displayName = conv.title || contact?.displayName;
    const hasRealPreview = Boolean(lastMsg?.text || lastMsg?.attachment);
    const previewLabel = lastMsg?.text
      ? lastMsg.text
      : lastMsg?.attachment?.type === 'image'
      ? 'Photo'
      : lastMsg?.attachment?.type === 'document'
      ? lastMsg.attachment.label || 'Document'
      : lastMsg?.attachment?.type === 'voice'
      ? 'Voice message'
      : lastMsg?.attachment?.type === 'location'
      ? 'Location shared'
      : lastMsg?.attachment?.type === 'contact'
      ? 'Contact shared'
      : '';

    const tickStatus = lastMsg?.status || conv.lastMessageStatus;

    return (
      <ListRow
        key={conv.id}
        role="listitem"
        size="lg"
        selected={isSelected}
        onClick={() => openConversation(conv.id)}
        leading={
          <Avatar
            type={conv.type === 'group' ? 'group' : 'user'}
            size="md"
            online={conv.type === 'direct' && Boolean(conv.isOnline)}
            label={displayName || contact?.roleLabel || 'Conversation avatar'}
          />
        }
        title={
          <div className="flex items-center justify-between gap-sm">
            {displayName ? (
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                {displayName}
              </span>
            ) : (
              <SkeletonBar widthClass={conv.skeletonWidths.name} heightClass="h-3.5" tone="strong" />
            )}

            {lastMsg?.timeLabel ? (
              <span
                className={`tabular-nums shrink-0 ${
                  conv.unreadCount > 0
                    ? 'text-caption-medium text-primary-dark dark:text-primary'
                    : 'text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {lastMsg.timeLabel}
              </span>
            ) : (
              <SkeletonBar
                widthClass={conv.skeletonWidths.time}
                heightClass="h-2.5"
                tone={conv.unreadCount > 0 ? 'primary' : 'subtle'}
                className="shrink-0"
              />
            )}
          </div>
        }
        subtitle={
          <div className="flex items-center justify-between gap-sm">
            {conv.isTyping ? (
              <div className="flex items-center gap-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-primary-dark dark:bg-primary" />
                <span className="w-1.5 h-1.5 rounded-full bg-primary-dark dark:bg-primary" />
                <span className="w-1.5 h-1.5 rounded-full bg-primary-dark dark:bg-primary" />
                <span className="text-caption-medium text-primary-dark dark:text-primary ml-xs">
                  typing…
                </span>
              </div>
            ) : hasRealPreview && lastMsg?.text ? (
              <span className="text-body text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {previewLabel}
              </span>
            ) : conv.messages.length === 0 ? (
              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                No messages yet
              </span>
            ) : (
              <SkeletonBar
                widthClass={conv.skeletonWidths.preview}
                heightClass="h-3"
                tone={conv.unreadCount > 0 ? 'medium' : 'subtle'}
              />
            )}

            <div className="flex items-center gap-xs shrink-0">
              {conv.muted && (
                <VolumeX
                  aria-label="Muted"
                  className="w-icon-sm h-icon-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                />
              )}
              {conv.pinned && (
                <Pin
                  aria-label="Pinned"
                  className="w-icon-sm h-icon-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                />
              )}
              {conv.unreadCount > 0 ? (
                <span
                  role="status"
                  aria-label={`${conv.unreadCount} unread messages`}
                  className="inline-flex items-center justify-center min-w-badge h-badge px-xs rounded-full bg-primary-dark text-light-surface"
                >
                  <span className="text-caption-medium tabular-nums">{conv.unreadCount}</span>
                </span>
              ) : tickStatus === 'read' ? (
                <CheckCheck aria-label="Read" className="w-icon-sm h-icon-sm text-read-tick" />
              ) : tickStatus === 'delivered' ? (
                <CheckCheck
                  aria-label="Delivered"
                  className="w-icon-sm h-icon-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                />
              ) : tickStatus === 'sent' ? (
                <Check
                  aria-label="Sent"
                  className="w-icon-sm h-icon-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                />
              ) : null}
            </div>
          </div>
        }
      />
    );
  };

  const filterTabs: { id: ChatFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'unread', label: 'Unread' },
    { id: 'groups', label: 'Groups' },
    { id: 'locked', label: 'Locked' },
  ];

  return (
    <div
      className={`relative flex flex-col bg-light-surface dark:bg-dark-surface ${
        isDesktopPanel ? 'h-full' : 'min-h-dvh-screen'
      }`}
    >
      <AppBar
        title={showArchivedOnly ? 'Archived' : 'Chats'}
        headingVariant="heading"
        onBack={showArchivedOnly ? goBack : undefined}
        backLabel="Back to chats"
        rightSlot={
          <>
            {isDesktopPanel ? (
              <Button
                variant="icon"
                aria-label="New conversation"
                onClick={() => navigate('new-chat')}
              >
                <SquarePen className="w-icon h-icon" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                variant="icon"
                aria-label="Open camera"
                onClick={handleCameraClick}
              >
                <Camera className="w-icon h-icon" aria-hidden="true" />
              </Button>
            )}

            <Button
              variant="icon"
              aria-label="More options"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <EllipsisVertical className="w-icon h-icon" aria-hidden="true" />
            </Button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setMenuOpen(false)}
                  aria-hidden="true"
                />
                <div
                  role="menu"
                  className="absolute right-0 top-control z-30 w-menu rounded-card bg-light-surface dark:bg-dark-surface border border-light-divider dark:border-dark-divider shadow-elevated py-xs"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate('new-group');
                    }}
                    className="w-full min-h-tap px-md text-left text-body text-light-on-surface dark:text-dark-on-surface hover:bg-light-background dark:hover:bg-dark-incoming-bubble cursor-pointer"
                  >
                    New group
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate('global-search');
                    }}
                    className="w-full min-h-tap px-md text-left text-body text-light-on-surface dark:text-dark-on-surface hover:bg-light-background dark:hover:bg-dark-incoming-bubble cursor-pointer"
                  >
                    Search all messages
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate('archived-chats');
                    }}
                    className="w-full min-h-tap px-md text-left text-body text-light-on-surface dark:text-dark-on-surface hover:bg-light-background dark:hover:bg-dark-incoming-bubble cursor-pointer"
                  >
                    Archived chats ({archivedCount})
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate('locked-chats');
                    }}
                    className="w-full min-h-tap px-md text-left text-body text-light-on-surface dark:text-dark-on-surface hover:bg-light-background dark:hover:bg-dark-incoming-bubble cursor-pointer"
                  >
                    Locked chats ({lockedCount})
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      toggleTheme();
                    }}
                    className="w-full min-h-tap px-md text-left text-body text-light-on-surface dark:text-dark-on-surface hover:bg-light-background dark:hover:bg-dark-incoming-bubble cursor-pointer"
                  >
                    Switch to {theme === 'dark' ? 'Light' : 'Dark'} mode
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setConnectionError(!connectionError);
                    }}
                    className="w-full min-h-tap px-md text-left text-body text-light-on-surface dark:text-dark-on-surface hover:bg-light-background dark:hover:bg-dark-incoming-bubble cursor-pointer"
                  >
                    {connectionError ? 'Clear sync error' : 'Test error banner'}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate('settings');
                    }}
                    className="w-full min-h-tap px-md text-left text-body text-light-on-surface dark:text-dark-on-surface hover:bg-light-background dark:hover:bg-dark-incoming-bubble cursor-pointer"
                  >
                    Settings
                  </button>
                </div>
              </>
            )}
          </>
        }
        bottomSlot={
          <>
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                navigate('global-search');
              }}
            >
              <SearchInput
                aria-label="Search conversations"
                placeholder="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                rightSlot={
                  <button
                    type="button"
                    onClick={() => navigate('global-search')}
                    className="min-h-tap px-sm inline-flex items-center text-caption-medium text-primary-dark dark:text-primary whitespace-nowrap shrink-0 hover:underline cursor-pointer"
                  >
                    Advanced
                  </button>
                }
              />
            </form>

            {!showArchivedOnly && (
              <div
                role="tablist"
                aria-label="Chat filters"
                className="flex items-center gap-xs overflow-x-auto"
              >
                {filterTabs.map((tab) => {
                  const selected = chatFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => {
                        if (tab.id === 'locked' && !lockedUnlocked) {
                          navigate('locked-chats');
                        } else {
                          setChatFilter(tab.id);
                        }
                      }}
                      className={`inline-flex items-center justify-center min-h-tap rounded-full px-md py-xs transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        selected
                          ? 'bg-primary-soft dark:bg-primary/25 text-light-on-surface dark:text-dark-on-surface'
                          : 'bg-light-surface dark:bg-dark-surface border border-light-divider dark:border-dark-divider text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-chat-canvas dark:hover:bg-dark-incoming-bubble'
                      }`}
                    >
                      <span className="text-body-medium">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        }
      />

      {connectionError && (
        <ConnectionErrorBanner
          onRetry={() => {
            setConnectionError(false);
            showToast('Conversations synced');
          }}
          onDismiss={() => setConnectionError(false)}
        />
      )}

      {/* Main Conversation List */}
      <main
        className={`flex-1 flex flex-col divide-y divide-light-divider dark:divide-dark-divider overflow-y-auto ${
          isDesktopPanel || showArchivedOnly ? 'pb-md' : 'pb-tab-clear'
        }`}
      >
        {!showArchivedOnly && chatFilter === 'all' && !searchQuery && (
          <ListRow
            size="sm"
            onClick={() => navigate('locked-chats')}
            leading={
              <div className="w-10 h-10 rounded-full bg-primary-soft dark:bg-primary/20 text-primary-dark dark:text-primary flex items-center justify-center shrink-0">
                <Lock className="w-icon h-icon" aria-hidden="true" />
              </div>
            }
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Locked chats
              </span>
            }
            trailing={
              <div className="flex items-center gap-xs">
                {lockedCount > 0 && (
                  <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {lockedCount}
                  </span>
                )}
                <ChevronRight
                  className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  aria-hidden="true"
                />
              </div>
            }
          />
        )}

        {!showArchivedOnly && archivedCount > 0 && chatFilter === 'all' && !searchQuery && (
          <ListRow
            size="sm"
            onClick={() => navigate('archived-chats')}
            leading={
              <div className="w-10 h-10 rounded-full bg-light-chat-canvas dark:bg-dark-incoming-bubble text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center shrink-0">
                <Archive className="w-icon h-icon" aria-hidden="true" />
              </div>
            }
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Archived
              </span>
            }
            trailing={
              <span className="text-caption-medium text-primary-dark dark:text-primary tabular-nums">
                {archivedCount}
              </span>
            }
          />
        )}

        {visibleConversations.length > 0 ? (
          <div
            className="flex flex-col divide-y divide-light-divider dark:divide-dark-divider"
            role="list"
            aria-label="Conversations"
          >
            {visibleConversations.map(renderConversationRow)}
          </div>
        ) : (
          <EmptyStateCard
            icon={showArchivedOnly ? Archive : Users}
            title={
              searchQuery
                ? 'No matching chats'
                : showArchivedOnly
                ? 'No archived chats'
                : `No ${chatFilter} chats`
            }
            description={
              searchQuery
                ? 'Try a different keyword or search across all messages.'
                : 'Start a new conversation or adjust your active filter.'
            }
            actionLabel={searchQuery || chatFilter !== 'all' ? 'Show all chats' : 'New chat'}
            onAction={() => {
              if (searchQuery) {
                setSearchQuery('');
              } else if (chatFilter !== 'all') {
                setChatFilter('all');
              } else {
                navigate('new-chat');
              }
            }}
          />
        )}
      </main>

      {/* Mobile Floating "New chat" Button & Bottom Tab Bar */}
      {!isDesktopPanel && !showArchivedOnly && (
        <>
          <button
            type="button"
            aria-label="New chat"
            onClick={() => navigate('new-chat')}
            className="fixed fab-above-tab z-20 inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary-dark text-light-surface shadow-elevated transition-colors duration-state-change ease-state-change hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 cursor-pointer"
          >
            <MessageSquarePlus className="w-icon h-icon" aria-hidden="true" />
          </button>
          <BottomNav active="chats" />
        </>
      )}
    </div>
  );
};
