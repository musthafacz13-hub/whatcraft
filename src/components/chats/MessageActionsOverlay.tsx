import React, { useState } from 'react';
import {
  Check,
  Copy,
  CornerUpLeft,
  CornerUpRight,
  Flame,
  Heart,
  Info,
  Plus,
  Smile,
  Sparkles,
  Star,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ReactionType } from '../../types/whatscraft';
import { SkeletonBar } from '../common/SkeletonText';

export const MessageActionsOverlay: React.FC = () => {
  const {
    actionMessage,
    setActionMessage,
    toggleReaction,
    setReplyingToMessage,
    setForwardingMessage,
    setInspectedMessage,
    toggleStarMessage,
    deleteMessage,
    navigate,
    openDialog,
    showToast,
  } = useApp();

  const [moreReactionsOpen, setMoreReactionsOpen] = useState(false);

  if (!actionMessage) return null;

  const reactionButtons: {
    type: ReactionType;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { type: 'thumbs-up', label: 'Thumbs up', icon: ThumbsUp },
    { type: 'heart', label: 'Heart', icon: Heart },
    { type: 'smile', label: 'Smile', icon: Smile },
    { type: 'sparkles', label: 'Sparkles', icon: Sparkles },
  ];

  const extraReactions: {
    type: ReactionType;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { type: 'check', label: 'Check', icon: Check },
    { type: 'flame', label: 'Flame', icon: Flame },
  ];

  const closeOverlay = () => {
    setMoreReactionsOpen(false);
    setActionMessage(null);
  };

  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between">
      {/* Dimmed Scrim Overlay */}
      <div
        className="fixed inset-0 bg-light-on-surface/40 dark:bg-black/60"
        onClick={closeOverlay}
        aria-hidden="true"
      />

      {/* Focused Long-Pressed Message + Reaction Bar Above */}
      <div className="relative z-10 flex-1 flex flex-col justify-center px-md max-w-lg mx-auto w-full pt-safe">
        <div
          className={`flex flex-col gap-sm max-w-bubble-focus ${
            actionMessage.direction === 'outgoing' ? 'self-end items-end' : 'self-start items-start'
          }`}
        >
          {/* Reaction Bar Above Bubble */}
          <div
            role="toolbar"
            aria-label="Message reactions"
            className="inline-flex items-center gap-xs rounded-full bg-light-surface dark:bg-dark-surface border border-light-divider dark:border-dark-divider shadow-elevated px-sm py-xs"
          >
            {reactionButtons.map((r) => {
              const Icon = r.icon;
              const isMine = actionMessage.reactions?.some((x) => x.type === r.type && x.byMe);
              return (
                <button
                  key={r.type}
                  type="button"
                  aria-label={r.label}
                  onClick={() => {
                    toggleReaction(actionMessage.conversationId, actionMessage.id, r.type);
                    setMoreReactionsOpen(false);
                  }}
                  className={`inline-flex items-center justify-center w-tap h-tap min-w-tap min-h-tap rounded-full transition-colors cursor-pointer ${
                    isMine
                      ? 'text-primary-dark dark:text-primary bg-primary-soft dark:bg-primary/20'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-chat-canvas dark:hover:bg-dark-incoming-bubble'
                  }`}
                >
                  <Icon className="w-icon h-icon" aria-hidden="true" />
                </button>
              );
            })}

            {moreReactionsOpen &&
              extraReactions.map((r) => {
                const Icon = r.icon;
                return (
                  <button
                    key={r.type}
                    type="button"
                    aria-label={r.label}
                    onClick={() => {
                      toggleReaction(actionMessage.conversationId, actionMessage.id, r.type);
                      setMoreReactionsOpen(false);
                    }}
                    className="inline-flex items-center justify-center w-tap h-tap min-w-tap min-h-tap rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-chat-canvas dark:hover:bg-dark-incoming-bubble transition-colors cursor-pointer"
                  >
                    <Icon className="w-icon h-icon" aria-hidden="true" />
                  </button>
                );
              })}

            <button
              type="button"
              aria-label="More reactions"
              onClick={() => setMoreReactionsOpen((v) => !v)}
              className="inline-flex items-center justify-center w-tap h-tap min-w-tap min-h-tap rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-chat-canvas dark:hover:bg-dark-incoming-bubble transition-colors cursor-pointer"
            >
              <Plus className="w-icon h-icon" aria-hidden="true" />
            </button>
          </div>

          {/* Highlighted Message Bubble */}
          <article
            className={`px-md py-sm rounded-bubble shadow-elevated ring-2 ring-primary/30 flex flex-col gap-xs ${
              actionMessage.direction === 'outgoing'
                ? 'bg-light-outgoing-bubble dark:bg-dark-outgoing-bubble rounded-tr-sm'
                : 'bg-light-incoming-bubble dark:bg-dark-incoming-bubble rounded-tl-sm'
            }`}
          >
            {actionMessage.text ? (
              <p className="text-message text-light-on-surface dark:text-dark-on-surface">
                {actionMessage.text}
              </p>
            ) : actionMessage.skeletonLines ? (
              <>
                {actionMessage.skeletonLines.map((w, idx) => (
                  <SkeletonBar key={idx} widthClass={w} heightClass="h-3.5" tone="bubble" />
                ))}
              </>
            ) : (
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                {actionMessage.attachment?.label || 'Attachment message'}
              </span>
            )}
            <div className="flex items-center justify-end mt-xs">
              {actionMessage.timeLabel ? (
                <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {actionMessage.timeLabel}
                </span>
              ) : (
                <SkeletonBar widthClass="w-8" heightClass="h-2" tone="medium" />
              )}
            </div>
          </article>
        </div>
      </div>

      {/* Action Sheet Below: Reply, Forward, Copy, Info, Star, Delete */}
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Message actions"
        className="relative z-10 w-full max-w-lg mx-auto bg-light-surface dark:bg-dark-surface rounded-t-card shadow-elevated pt-sm pb-safe-lg px-md border-t border-light-divider dark:border-dark-divider"
      >
        <div
          className="w-tap h-xs rounded-full bg-light-divider dark:bg-dark-divider mx-auto mb-sm"
          aria-hidden="true"
        />

        <div className="flex flex-col divide-y divide-light-divider dark:divide-dark-divider">
          <button
            type="button"
            onClick={() => {
              setReplyingToMessage(actionMessage);
              closeOverlay();
            }}
            className="w-full min-h-control px-md flex items-center gap-md rounded-card hover:bg-light-background dark:hover:bg-dark-incoming-bubble transition-colors cursor-pointer"
          >
            <CornerUpLeft
              className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            />
            <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
              Reply
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setForwardingMessage(actionMessage);
              closeOverlay();
              navigate('forward');
            }}
            className="w-full min-h-control px-md flex items-center gap-md rounded-card hover:bg-light-background dark:hover:bg-dark-incoming-bubble transition-colors cursor-pointer"
          >
            <CornerUpRight
              className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            />
            <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
              Forward
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const textToCopy =
                actionMessage.text || actionMessage.attachment?.label || 'Message';
              navigator.clipboard?.writeText(textToCopy).catch(() => {});
              closeOverlay();
              showToast('Copied to clipboard');
            }}
            className="w-full min-h-control px-md flex items-center gap-md rounded-card hover:bg-light-background dark:hover:bg-dark-incoming-bubble transition-colors cursor-pointer"
          >
            <Copy
              className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            />
            <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
              Copy
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setInspectedMessage(actionMessage);
              closeOverlay();
              navigate('message-info');
            }}
            className="w-full min-h-control px-md flex items-center gap-md rounded-card hover:bg-light-background dark:hover:bg-dark-incoming-bubble transition-colors cursor-pointer"
          >
            <Info
              className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            />
            <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
              Info
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              toggleStarMessage(actionMessage.conversationId, actionMessage.id);
              setMoreReactionsOpen(false);
            }}
            className="w-full min-h-control px-md flex items-center gap-md rounded-card hover:bg-light-background dark:hover:bg-dark-incoming-bubble transition-colors cursor-pointer"
          >
            <Star
              className={`w-icon h-icon ${
                actionMessage.starred
                  ? 'fill-warning text-warning'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
              aria-hidden="true"
            />
            <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
              {actionMessage.starred ? 'Unstar' : 'Star'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const target = actionMessage;
              closeOverlay();
              openDialog({
                title: 'Delete message?',
                description: 'This message will be permanently removed from this chat.',
                confirmLabel: 'Delete',
                destructive: true,
                onConfirm: () => deleteMessage(target.conversationId, target.id),
              });
            }}
            className="w-full min-h-control px-md flex items-center gap-md rounded-card hover:bg-error/10 transition-colors cursor-pointer"
          >
            <Trash2 className="w-icon h-icon text-error" aria-hidden="true" />
            <span className="text-body-medium text-error">Delete</span>
          </button>
        </div>
      </section>
    </div>
  );
};
