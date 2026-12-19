import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  CheckCheck,
  EllipsisVertical,
  FileText,
  Flame,
  Heart,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  Mic,
  MoreHorizontal,
  Paperclip,
  Pause,
  Phone,
  Play,
  Search,
  Send,
  Smile,
  Sparkles,
  Star,
  ThumbsUp,
  Trash2,
  User,
  Video,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Message, ReactionType } from '../../types/whatscraft';
import { Avatar } from '../common/Avatar';
import { EmptyStateCard } from '../common/Dialogs';
import { SkeletonBar } from '../common/SkeletonText';
import { Button, SearchInput } from '../common/UI';

const VOICE_WAVEFORM_HEIGHTS = [
  'h-2',
  'h-4',
  'h-6',
  'h-3',
  'h-5',
  'h-3',
  'h-6',
  'h-4',
  'h-2',
  'h-5',
  'h-3',
  'h-4',
];

const QUICK_EMOJI_SET = [
  '👍',
  '❤️',
  '😊',
  '🙌',
  '🎉',
  '🔥',
  '👏',
  '✨',
  '🤝',
  '✅',
  '📌',
  '💬',
  '📷',
  '🎧',
  '📍',
  '⏱️',
];

export const ReactionIcon: React.FC<{ type: ReactionType; className?: string }> = ({
  type,
  className = 'w-icon-sm h-icon-sm',
}) => {
  switch (type) {
    case 'thumbs-up':
      return <ThumbsUp className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'smile':
      return <Smile className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'check':
      return <Check className={className} />;
    case 'flame':
      return <Flame className={className} />;
  }
};

export const ConversationPane: React.FC<{ isDesktopPane?: boolean }> = ({
  isDesktopPane = false,
}) => {
  const {
    conversations,
    activeConversationId,
    getContactById,
    goBack,
    navigate,
    sendMessage,
    toggleReaction,
    setAttachmentSheetOpen,
    setActionMessage,
    replyingToMessage,
    setReplyingToMessage,
    setMediaPreview,
    startCall,
    toggleMuteConversation,
    toggleLockConversation,
    toggleArchiveConversation,
    clearConversation,
    openDialog,
    requestPermission,
    showToast,
  } = useApp();

  const conversation = conversations.find((c) => c.id === activeConversationId) || conversations[0];
  const contact = getContactById(conversation?.contactId);

  const [draft, setDraft] = useState('');
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [inChatSearchOpen, setInChatSearchOpen] = useState(false);
  const [inChatQuery, setInChatQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation?.id, conversation?.messages.length]);

  useEffect(() => {
    if (!isRecording) return;
    const t = window.setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [isRecording]);

  if (!conversation) {
    return (
      <div
        className={`flex-1 flex flex-col bg-light-chat-canvas dark:bg-dark-chat-canvas ${
          isDesktopPane ? 'h-full' : 'min-h-dvh-screen'
        }`}
      >
        <EmptyStateCard
          icon={MessageCircle}
          title="Select a conversation"
          description="Choose a chat from the list or start a new conversation."
          actionLabel="New chat"
          onAction={() => navigate('new-chat')}
        />
      </div>
    );
  }

  const displayName = conversation.title || contact?.displayName;

  const filteredMessages = inChatQuery.trim()
    ? conversation.messages.filter((m) =>
        (m.text || m.attachment?.label || '').toLowerCase().includes(inChatQuery.toLowerCase())
      )
    : conversation.messages;

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!draft.trim()) return;
    sendMessage(conversation.id, {
      text: draft.trim(),
      replyTo: replyingToMessage
        ? {
            messageId: replyingToMessage.id,
            senderLabel:
              replyingToMessage.direction === 'outgoing'
                ? 'You'
                : displayName || contact?.roleLabel || 'Contact',
            snippet: replyingToMessage.text || replyingToMessage.attachment?.label,
            isSkeleton: !replyingToMessage.text && !replyingToMessage.attachment?.label,
          }
        : undefined,
    });
    setDraft('');
    setEmojiOpen(false);
  };

  const handleStartRecording = () => {
    requestPermission('microphone', () => {
      setRecordSeconds(0);
      setIsRecording(true);
    });
  };

  const handleSendVoiceNote = () => {
    const dur = Math.max(1, recordSeconds);
    setIsRecording(false);
    setRecordSeconds(0);
    sendMessage(conversation.id, {
      attachment: {
        type: 'voice',
        durationSeconds: dur,
      },
    });
  };

  const handleOpenCamera = () => {
    requestPermission('camera', () => {
      setMediaPreview({
        mode: 'send',
        attachmentType: 'camera',
        title: 'Camera preview',
        subtitle: 'Add an optional caption before sending',
        conversationId: conversation.id,
      });
    });
  };

  const renderTick = (status?: Message['status']) => {
    if (status === 'read') {
      return <CheckCheck aria-label="Read" className="w-icon-sm h-icon-sm text-read-tick" />;
    }
    if (status === 'delivered') {
      return (
        <CheckCheck
          aria-label="Delivered"
          className="w-icon-sm h-icon-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
        />
      );
    }
    if (status === 'sent') {
      return (
        <Check
          aria-label="Sent"
          className="w-icon-sm h-icon-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
        />
      );
    }
    return null;
  };

  const renderMessageBubble = (msg: Message) => {
    const isOutgoing = msg.direction === 'outgoing';
    const bubbleClass = isOutgoing
      ? 'bg-light-outgoing-bubble dark:bg-dark-outgoing-bubble rounded-bubble rounded-tr-sm'
      : 'bg-light-incoming-bubble dark:bg-dark-incoming-bubble rounded-bubble rounded-tl-sm';

    const hasReactions = msg.reactions && msg.reactions.length > 0;

    return (
      <div
        key={msg.id}
        className={`group flex flex-col max-w-bubble lg:max-w-md ${
          isOutgoing ? 'self-end items-end' : 'self-start items-start'
        }`}
      >
        <div className="relative flex items-end gap-xs w-full">
          {isOutgoing && (
            <button
              type="button"
              aria-label="Message actions"
              onClick={() => setActionMessage(msg)}
              className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity w-tap h-tap min-w-tap min-h-tap rounded-full bg-light-surface/90 dark:bg-dark-surface border border-light-divider dark:border-dark-divider hidden sm:flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0 cursor-pointer"
            >
              <MoreHorizontal className="w-icon h-icon" aria-hidden="true" />
            </button>
          )}

          <article
            onClick={() => {
              if (!msg.attachment || msg.attachment.type === 'voice') {
                setActionMessage(msg);
              }
            }}
            className={`w-full shadow-surface flex flex-col gap-xs cursor-pointer ${bubbleClass} ${
              msg.attachment?.type === 'image' ? 'p-xs' : 'px-md py-sm'
            }`}
          >
            {msg.forwarded && (
              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant italic">
                Forwarded
              </span>
            )}

            {msg.replyTo && (
              <div className="rounded-DEFAULT bg-light-surface/70 dark:bg-dark-background/50 border border-light-divider dark:border-dark-divider px-sm py-xs flex flex-col gap-xs">
                {msg.replyTo.isSkeleton ? (
                  <>
                    <SkeletonBar widthClass="w-20" heightClass="h-2.5" tone="primary" />
                    <SkeletonBar widthClass="w-40" heightClass="h-2.5" tone="medium" />
                  </>
                ) : (
                  <>
                    <span className="text-caption-medium text-primary-dark dark:text-primary">
                      {msg.replyTo.senderLabel}
                    </span>
                    <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {msg.replyTo.snippet}
                    </span>
                  </>
                )}
              </div>
            )}

            {/* Image Attachment */}
            {msg.attachment?.type === 'image' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMediaPreview({
                    mode: 'view',
                    attachmentType: 'image',
                    title: msg.attachment?.label || 'Image attachment',
                    subtitle: msg.text,
                    previewUrl: msg.attachment?.previewUrl,
                  });
                }}
                aria-label="Open image viewer"
                className="w-media-w h-media-h rounded-card bg-light-chat-canvas dark:bg-dark-background border border-light-divider dark:border-dark-divider flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant overflow-hidden cursor-pointer"
              >
                {msg.attachment.previewUrl ? (
                  <img
                    src={msg.attachment.previewUrl}
                    alt={msg.attachment.label || 'Shared image'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon className="w-icon-lg h-icon-lg" aria-hidden="true" />
                )}
              </button>
            )}

            {/* Voice / Audio Note */}
            {(msg.attachment?.type === 'voice' || msg.attachment?.type === 'audio') && (
              <div className="flex flex-col gap-xs">
                <div className="flex items-center gap-sm">
                  <button
                    type="button"
                    aria-label={playingVoiceId === msg.id ? 'Pause voice note' : 'Play voice note'}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPlayingVoiceId((cur) => (cur === msg.id ? null : msg.id));
                    }}
                    className="w-tap h-tap min-w-tap min-h-tap rounded-full bg-primary-dark text-light-surface flex items-center justify-center shrink-0 hover:bg-primary transition-colors cursor-pointer"
                  >
                    {playingVoiceId === msg.id ? (
                      <Pause className="w-icon h-icon" aria-hidden="true" />
                    ) : (
                      <Play className="w-icon h-icon" aria-hidden="true" />
                    )}
                  </button>
                  <div className="flex items-center gap-xs h-6" aria-label="Voice waveform">
                    {VOICE_WAVEFORM_HEIGHTS.map((h, idx) => (
                      <span
                        key={idx}
                        className={`w-1 ${h} rounded-full ${
                          playingVoiceId === msg.id || idx < 4
                            ? 'bg-primary-dark/70 dark:bg-primary/80'
                            : 'bg-light-on-surface/25 dark:bg-dark-on-surface/25'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                {msg.attachment.durationSeconds !== undefined && (
                  <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    0:{String(msg.attachment.durationSeconds).padStart(2, '0')}
                  </span>
                )}
              </div>
            )}

            {/* Document Attachment */}
            {msg.attachment?.type === 'document' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMediaPreview({
                    mode: 'view',
                    attachmentType: 'document',
                    title: msg.attachment?.label || 'Document',
                    subtitle: msg.attachment?.meta || 'File preview',
                  });
                }}
                className="rounded-card bg-light-background dark:bg-dark-background border border-light-divider dark:border-dark-divider p-sm min-h-tap flex items-center gap-sm text-left cursor-pointer"
              >
                <div className="w-10 h-10 rounded-DEFAULT bg-primary-soft dark:bg-primary/20 text-primary-dark dark:text-primary flex items-center justify-center shrink-0">
                  <FileText className="w-icon h-icon" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-xs pr-md min-w-0">
                  {msg.attachment.label && msg.attachment.label !== 'Document' ? (
                    <>
                      <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                        {msg.attachment.label}
                      </span>
                      <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {msg.attachment.meta || 'Document'}
                      </span>
                    </>
                  ) : (
                    <>
                      <SkeletonBar widthClass="w-32" heightClass="h-3" tone="strong" />
                      <SkeletonBar widthClass="w-16" heightClass="h-2.5" tone="medium" />
                    </>
                  )}
                </div>
              </button>
            )}

            {/* Location Attachment */}
            {msg.attachment?.type === 'location' && (
              <div className="rounded-card bg-light-background dark:bg-dark-background border border-light-divider dark:border-dark-divider p-sm flex items-center gap-sm">
                <div className="w-10 h-10 rounded-DEFAULT bg-primary-soft dark:bg-primary/20 text-primary-dark dark:text-primary flex items-center justify-center shrink-0">
                  <MapPin className="w-icon h-icon" aria-hidden="true" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                    {msg.attachment.label || 'Shared location'}
                  </span>
                  <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {msg.attachment.meta || 'Current pin'}
                  </span>
                </div>
              </div>
            )}

            {/* Contact Attachment */}
            {msg.attachment?.type === 'contact' && (
              <div className="rounded-card bg-light-background dark:bg-dark-background border border-light-divider dark:border-dark-divider p-sm flex items-center gap-sm">
                <div className="w-10 h-10 rounded-full bg-light-chat-canvas dark:bg-dark-incoming-bubble text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center shrink-0">
                  <User className="w-icon h-icon" aria-hidden="true" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                    {msg.attachment.label || 'Shared contact'}
                  </span>
                  <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Whatscraft contact card
                  </span>
                </div>
              </div>
            )}

            {/* Text or Skeleton Lines */}
            {msg.text ? (
              <p
                className={`text-message text-light-on-surface dark:text-dark-on-surface whitespace-pre-wrap break-words ${
                  msg.attachment?.type === 'image' ? 'px-xs' : ''
                }`}
              >
                {msg.text}
              </p>
            ) : msg.skeletonLines ? (
              <div
                className={`flex flex-col gap-xs ${
                  msg.attachment?.type === 'image' ? 'px-xs' : ''
                }`}
              >
                {msg.skeletonLines.map((w, idx) => (
                  <SkeletonBar key={idx} widthClass={w} heightClass="h-3" tone="bubble" />
                ))}
              </div>
            ) : null}

            {/* Footer: Star, Time, Ticks */}
            <div
              className={`flex items-center justify-end gap-xs mt-xs ${
                msg.attachment?.type === 'image' ? 'px-xs pb-xs' : ''
              }`}
            >
              {msg.starred && (
                <Star className="w-icon-sm h-icon-sm fill-warning text-warning" aria-label="Starred" />
              )}
              {msg.timeLabel ? (
                <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {msg.timeLabel}
                </span>
              ) : (
                <SkeletonBar
                  widthClass={msg.skeletonTimeWidth || 'w-8'}
                  heightClass="h-2"
                  tone="medium"
                />
              )}
              {isOutgoing && renderTick(msg.status)}
            </div>
          </article>

          {!isOutgoing && (
            <button
              type="button"
              aria-label="Message actions"
              onClick={() => setActionMessage(msg)}
              className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity w-tap h-tap min-w-tap min-h-tap rounded-full bg-light-surface/90 dark:bg-dark-surface border border-light-divider dark:border-dark-divider hidden sm:flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0 cursor-pointer"
            >
              <MoreHorizontal className="w-icon h-icon" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Reaction Chips with >=44px tap area */}
        {hasReactions && (
          <div className="flex items-center gap-xs ml-sm z-10">
            {msg.reactions!.map((r) => (
              <button
                key={r.type}
                type="button"
                onClick={() => toggleReaction(conversation.id, msg.id, r.type)}
                className="inline-flex items-center min-h-tap -my-xs cursor-pointer"
              >
                <span className="px-sm py-xs rounded-full bg-light-surface dark:bg-dark-surface border border-light-divider dark:border-dark-divider shadow-surface inline-flex items-center gap-xs hover:bg-primary-soft dark:hover:bg-primary/20 transition-colors">
                  <ReactionIcon
                    type={r.type}
                    className="w-icon-sm h-icon-sm text-primary-dark dark:text-primary"
                  />
                  <span className="text-caption-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {r.count}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className={`flex flex-col bg-light-chat-canvas dark:bg-dark-chat-canvas ${
        isDesktopPane ? 'h-full' : 'min-h-dvh-screen'
      }`}
    >
      {/* Top Conversation Bar */}
      <header className="sticky top-0 z-10 flex items-center justify-between gap-xs px-md pt-safe bg-light-surface dark:bg-dark-surface border-b border-light-divider dark:border-dark-divider">
        <div className="flex items-center justify-between gap-xs w-full min-h-row py-xs">
          <div className="flex items-center gap-xs min-w-0 flex-1">
            {!isDesktopPane && (
              <Button variant="icon" aria-label="Back to chats" onClick={goBack} className="-ml-sm">
                <ArrowLeft className="w-icon h-icon" aria-hidden="true" />
              </Button>
            )}

            <button
              type="button"
              onClick={() => navigate('contact-info')}
              className="flex items-center gap-sm min-w-0 min-h-tap text-left rounded-card px-xs py-xs hover:bg-light-background dark:hover:bg-dark-incoming-bubble/60 transition-colors cursor-pointer"
            >
              <Avatar
                type={conversation.type === 'group' ? 'group' : 'user'}
                size="sm"
                online={conversation.type === 'direct' && Boolean(conversation.isOnline)}
                label={displayName || contact?.roleLabel || 'Active conversation avatar'}
              />

              <div className="flex flex-col gap-xs min-w-0">
                {displayName ? (
                  <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                    {displayName}
                  </span>
                ) : (
                  <SkeletonBar widthClass="w-28" heightClass="h-3.5" tone="strong" />
                )}

                {conversation.isTyping ? (
                  <span className="text-caption-medium text-primary-dark dark:text-primary">
                    typing…
                  </span>
                ) : conversation.type === 'group' ? (
                  <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {(conversation.memberIds?.length || 3) + 1} participants
                  </span>
                ) : (
                  <div className="flex items-center gap-xs">
                    <span
                      className={`inline-block w-2 h-2 rounded-full ${
                        conversation.isOnline
                          ? 'bg-primary'
                          : 'bg-light-on-surface-variant/40 dark:bg-dark-on-surface-variant/40'
                      }`}
                      aria-hidden="true"
                    />
                    <SkeletonBar widthClass="w-14" heightClass="h-2.5" tone="primary" />
                  </div>
                )}
              </div>
            </button>
          </div>

          {/* Header Actions */}
          <div className="relative flex items-center shrink-0">
            <Button
              variant="icon"
              aria-label="Search in conversation"
              onClick={() => setInChatSearchOpen((v) => !v)}
            >
              <Search className="w-icon h-icon" aria-hidden="true" />
            </Button>
            <Button
              variant="icon"
              aria-label="Voice call"
              onClick={() => startCall(conversation.contactId || 'contact-1', 'audio')}
            >
              <Phone className="w-icon h-icon" aria-hidden="true" />
            </Button>
            <Button
              variant="icon"
              aria-label="Video call"
              onClick={() => startCall(conversation.contactId || 'contact-1', 'video')}
              className="hidden sm:inline-flex"
            >
              <Video className="w-icon h-icon" aria-hidden="true" />
            </Button>
            <Button
              variant="icon"
              aria-label="More options"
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
                      navigate('contact-info');
                    }}
                    className="w-full min-h-tap px-md text-left text-body text-light-on-surface dark:text-dark-on-surface hover:bg-light-background dark:hover:bg-dark-incoming-bubble cursor-pointer"
                  >
                    {conversation.type === 'group' ? 'Group info' : 'Contact info'}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      toggleMuteConversation(conversation.id);
                    }}
                    className="w-full min-h-tap px-md text-left text-body text-light-on-surface dark:text-dark-on-surface hover:bg-light-background dark:hover:bg-dark-incoming-bubble cursor-pointer"
                  >
                    {conversation.muted ? 'Unmute notifications' : 'Mute notifications'}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      toggleLockConversation(conversation.id);
                    }}
                    className="w-full min-h-tap px-md text-left text-body text-light-on-surface dark:text-dark-on-surface hover:bg-light-background dark:hover:bg-dark-incoming-bubble cursor-pointer"
                  >
                    {conversation.locked ? 'Unlock chat' : 'Lock chat'}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      toggleArchiveConversation(conversation.id);
                    }}
                    className="w-full min-h-tap px-md text-left text-body text-light-on-surface dark:text-dark-on-surface hover:bg-light-background dark:hover:bg-dark-incoming-bubble cursor-pointer"
                  >
                    {conversation.archived ? 'Unarchive chat' : 'Archive chat'}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      openDialog({
                        title: 'Clear this chat?',
                        description: 'All messages in this conversation will be removed.',
                        confirmLabel: 'Clear chat',
                        destructive: true,
                        onConfirm: () => clearConversation(conversation.id),
                      });
                    }}
                    className="w-full min-h-tap px-md text-left text-body text-error hover:bg-error/10 cursor-pointer"
                  >
                    Clear messages
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* In-Chat Search Bar */}
      {inChatSearchOpen && (
        <div className="flex items-center gap-sm px-md py-sm bg-light-surface dark:bg-dark-surface border-b border-light-divider dark:border-dark-divider">
          <div className="flex-1 min-w-0">
            <SearchInput
              autoFocus
              aria-label="Search in conversation"
              placeholder="Search in conversation"
              value={inChatQuery}
              onChange={(e) => setInChatQuery(e.target.value)}
            />
          </div>
          <Button
            variant="icon"
            aria-label="Close search"
            onClick={() => {
              setInChatSearchOpen(false);
              setInChatQuery('');
            }}
          >
            <X className="w-icon h-icon" aria-hidden="true" />
          </Button>
        </div>
      )}

      {/* Message Canvas */}
      <section
        aria-label="Message history"
        className="flex-1 flex flex-col gap-md px-md lg:px-lg py-md lg:py-lg overflow-y-auto"
      >
        {/* Date Chip */}
        <div className="self-center px-md py-xs rounded-full bg-light-surface dark:bg-dark-surface border border-light-divider dark:border-dark-divider shadow-surface">
          <SkeletonBar widthClass="w-14" heightClass="h-2.5" tone="medium" />
        </div>

        {filteredMessages.length > 0 ? (
          filteredMessages.map(renderMessageBubble)
        ) : (
          <EmptyStateCard
            icon={MessageCircle}
            title={inChatQuery ? 'No matching messages' : 'No messages yet'}
            description={
              inChatQuery
                ? 'Try a different keyword.'
                : 'Send a message, voice note, or attachment below to start the conversation.'
            }
          />
        )}

        {/* Typing Indicator */}
        {conversation.isTyping && (
          <div
            role="status"
            aria-label="Typing"
            className="self-start inline-flex items-center gap-xs px-md py-sm rounded-bubble rounded-tl-sm bg-light-incoming-bubble dark:bg-dark-incoming-bubble shadow-surface"
          >
            <span className="w-2 h-2 rounded-full bg-light-on-surface-variant/40 dark:bg-dark-on-surface-variant/50" />
            <span className="w-2 h-2 rounded-full bg-light-on-surface-variant/40 dark:bg-dark-on-surface-variant/50" />
            <span className="w-2 h-2 rounded-full bg-light-on-surface-variant/40 dark:bg-dark-on-surface-variant/50" />
          </div>
        )}

        <div ref={bottomRef} />
      </section>

      {/* Reply Banner */}
      {replyingToMessage && (
        <div className="flex items-center justify-between gap-sm px-md py-sm bg-light-surface dark:bg-dark-surface border-t border-light-divider dark:border-dark-divider">
          <div className="flex-1 rounded-DEFAULT bg-light-background dark:bg-dark-background border border-light-divider dark:border-dark-divider px-sm py-xs min-w-0">
            <span className="block text-caption-medium text-primary-dark dark:text-primary">
              Replying to{' '}
              {replyingToMessage.direction === 'outgoing' ? 'yourself' : displayName || 'contact'}
            </span>
            <span className="block text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {replyingToMessage.text || replyingToMessage.attachment?.label || 'Message'}
            </span>
          </div>
          <Button
            variant="icon"
            aria-label="Cancel reply"
            onClick={() => setReplyingToMessage(null)}
          >
            <X className="w-icon h-icon" aria-hidden="true" />
          </Button>
        </div>
      )}

      {/* Emoji Panel */}
      {emojiOpen && (
        <div
          aria-label="Emoji picker"
          className="bg-light-surface dark:bg-dark-surface border-t border-light-divider dark:border-dark-divider px-md py-sm"
        >
          <div className="flex items-center justify-between mb-xs">
            <span className="text-caption-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Emojis &amp; Reactions
            </span>
            <Button
              variant="icon"
              aria-label="Close emoji panel"
              onClick={() => setEmojiOpen(false)}
            >
              <X className="w-icon h-icon" aria-hidden="true" />
            </Button>
          </div>
          <div className="grid grid-cols-8 gap-xs">
            {QUICK_EMOJI_SET.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setDraft((d) => `${d}${em}`)}
                className="min-h-tap rounded-DEFAULT hover:bg-light-background dark:hover:bg-dark-incoming-bubble text-title flex items-center justify-center cursor-pointer"
              >
                {em}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Input Bar */}
      <footer className="sticky bottom-0 z-10 bg-light-surface dark:bg-dark-surface border-t border-light-divider dark:border-dark-divider px-sm lg:px-lg pt-sm pb-safe">
        {isRecording ? (
          <div className="flex items-center justify-between gap-sm min-h-tap">
            <Button
              variant="icon"
              aria-label="Discard recording"
              onClick={() => {
                setIsRecording(false);
                setRecordSeconds(0);
                showToast('Recording discarded');
              }}
              className="text-error hover:bg-error/10 dark:hover:bg-error/20"
            >
              <Trash2 className="w-icon h-icon" aria-hidden="true" />
            </Button>
            <div className="flex-1 flex items-center gap-sm px-md min-h-tap rounded-full bg-light-background dark:bg-dark-background border border-light-divider dark:border-dark-divider">
              <span className="w-2.5 h-2.5 rounded-full bg-error" aria-hidden="true" />
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface tabular-nums">
                Recording 0:{String(recordSeconds).padStart(2, '0')}
              </span>
            </div>
            <button
              type="button"
              aria-label="Send voice message"
              onClick={handleSendVoiceNote}
              className="inline-flex items-center justify-center w-tap h-tap min-w-tap min-h-tap rounded-full bg-primary-dark text-light-surface hover:bg-primary shrink-0 cursor-pointer"
            >
              <Send className="w-icon h-icon" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="flex items-center gap-xs">
            <div className="flex-1 flex items-center min-h-tap rounded-full bg-light-background dark:bg-dark-background border border-light-divider dark:border-dark-divider px-xs gap-xs focus-within:border-primary focus-within:bg-light-surface dark:focus-within:bg-dark-surface transition-colors">
              <Button
                variant="icon"
                aria-label="Insert emoji"
                onClick={() => setEmojiOpen((v) => !v)}
                className={emojiOpen ? 'text-primary-dark dark:text-primary' : ''}
              >
                <Smile className="w-icon h-icon" aria-hidden="true" />
              </Button>

              <input
                id="composer-input"
                type="text"
                aria-label="Message"
                placeholder="Message"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="flex-1 min-w-0 bg-transparent border-0 p-0 text-body text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:ring-0"
              />

              <Button
                variant="icon"
                aria-label="Attach file"
                onClick={() => setAttachmentSheetOpen(true)}
              >
                <Paperclip className="w-icon h-icon" aria-hidden="true" />
              </Button>

              <Button
                variant="icon"
                aria-label="Open camera"
                onClick={handleOpenCamera}
              >
                <Camera className="w-icon h-icon" aria-hidden="true" />
              </Button>
            </div>

            {draft.trim() ? (
              <button
                type="submit"
                aria-label="Send message"
                className="inline-flex items-center justify-center w-tap h-tap min-w-tap min-h-tap rounded-full bg-primary-dark text-light-surface hover:bg-primary shrink-0 transition-colors cursor-pointer"
              >
                <Send className="w-icon h-icon" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                aria-label="Record voice message"
                onClick={handleStartRecording}
                className="inline-flex items-center justify-center w-tap h-tap min-w-tap min-h-tap rounded-full bg-primary-dark text-light-surface hover:bg-primary shrink-0 transition-colors cursor-pointer"
              >
                <Mic className="w-icon h-icon" aria-hidden="true" />
              </button>
            )}
          </form>
        )}
      </footer>
    </div>
  );
};
