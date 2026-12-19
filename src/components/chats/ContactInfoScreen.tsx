import React, { useState } from 'react';
import {
  Ban,
  BellOff,
  ChevronRight,
  EllipsisVertical,
  Flag,
  Image as ImageIcon,
  Lock,
  Phone,
  Search,
  Timer,
  Video,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Conversation } from '../../types/whatscraft';
import { Avatar } from '../common/Avatar';
import { SkeletonBar } from '../common/SkeletonText';
import { AppBar, Button, ListRow, Sheet, Switch } from '../common/UI';

export const ContactInfoScreen: React.FC = () => {
  const {
    conversations,
    activeConversationId,
    contacts,
    getContactById,
    goBack,
    navigate,
    startCall,
    setMediaPreview,
    toggleMuteConversation,
    toggleLockConversation,
    setDisappearingTimer,
    toggleBlockContact,
    openDialog,
    showToast,
  } = useApp();

  const conversation = conversations.find((c) => c.id === activeConversationId) || conversations[0];
  const contact = getContactById(conversation?.contactId);
  const [timerSheetOpen, setTimerSheetOpen] = useState(false);

  if (!conversation) return null;

  const isGroup = conversation.type === 'group';
  const displayName = conversation.title || contact?.displayName;
  const isBlocked = contact?.isBlocked ?? false;

  const timerLabelMap: Record<Conversation['disappearingTimer'], string> = {
    off: 'Off',
    '24h': '24 hours',
    '7d': '7 days',
    '90d': '90 days',
  };

  return (
    <div className="flex flex-col min-h-dvh-screen bg-light-background dark:bg-dark-background">
      <AppBar
        onBack={goBack}
        backLabel="Back to conversation"
        rightSlot={
          <Button
            variant="icon"
            aria-label="More options"
            onClick={() => showToast(isGroup ? 'Group options' : 'Contact options')}
          >
            <EllipsisVertical className="w-icon h-icon" aria-hidden="true" />
          </Button>
        }
      />

      {/* Main Scrollable Content */}
      <main className="flex-1 flex flex-col gap-md pb-safe-lg">
        {/* Contact Hero */}
        <section
          aria-label="Contact details"
          className="bg-light-surface dark:bg-dark-surface border-b border-light-divider dark:border-dark-divider px-md pt-md pb-lg flex flex-col items-center gap-md"
        >
          <Avatar
            type={isGroup ? 'group' : 'user'}
            size="xl"
            label={displayName || contact?.roleLabel || 'Contact avatar'}
          />

          <div className="flex flex-col items-center gap-sm">
            {displayName ? (
              <h1 className="font-title text-title text-light-on-surface dark:text-dark-on-surface">
                {displayName}
              </h1>
            ) : (
              <SkeletonBar widthClass="w-40" heightClass="h-5" tone="strong" />
            )}

            {isGroup ? (
              <span className="text-body text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Group · {(conversation.memberIds?.length || 3) + 1} members
              </span>
            ) : contact?.phoneLabel ? (
              <span className="text-body text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {contact.phoneLabel}
              </span>
            ) : (
              <SkeletonBar widthClass="w-32" heightClass="h-3.5" tone="medium" />
            )}
          </div>

          {/* Audio / Video / Search Action Buttons */}
          <div className="grid grid-cols-3 gap-sm w-full pt-xs max-w-md">
            <button
              type="button"
              onClick={() => startCall(conversation.contactId || 'contact-1', 'audio')}
              className="min-h-row-md rounded-card bg-light-background dark:bg-dark-background border border-light-divider dark:border-dark-divider flex flex-col items-center justify-center gap-xs text-primary-dark dark:text-primary hover:bg-primary-soft dark:hover:bg-primary/20 transition-colors cursor-pointer"
            >
              <Phone className="w-icon h-icon" aria-hidden="true" />
              <span className="text-caption-medium text-light-on-surface dark:text-dark-on-surface">
                Audio
              </span>
            </button>

            <button
              type="button"
              onClick={() => startCall(conversation.contactId || 'contact-1', 'video')}
              className="min-h-row-md rounded-card bg-light-background dark:bg-dark-background border border-light-divider dark:border-dark-divider flex flex-col items-center justify-center gap-xs text-primary-dark dark:text-primary hover:bg-primary-soft dark:hover:bg-primary/20 transition-colors cursor-pointer"
            >
              <Video className="w-icon h-icon" aria-hidden="true" />
              <span className="text-caption-medium text-light-on-surface dark:text-dark-on-surface">
                Video
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('global-search')}
              className="min-h-row-md rounded-card bg-light-background dark:bg-dark-background border border-light-divider dark:border-dark-divider flex flex-col items-center justify-center gap-xs text-primary-dark dark:text-primary hover:bg-primary-soft dark:hover:bg-primary/20 transition-colors cursor-pointer"
            >
              <Search className="w-icon h-icon" aria-hidden="true" />
              <span className="text-caption-medium text-light-on-surface dark:text-dark-on-surface">
                Search
              </span>
            </button>
          </div>
        </section>

        {/* About Section */}
        <section
          aria-label="About"
          className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider px-md py-md flex flex-col gap-sm"
        >
          <span className="text-caption-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {isGroup ? 'Group description' : 'About'}
          </span>
          {contact?.aboutLabel ? (
            <p className="text-body text-light-on-surface dark:text-dark-on-surface">
              {contact.aboutLabel}
            </p>
          ) : (
            <SkeletonBar widthClass="w-60" heightClass="h-3.5" tone="strong" />
          )}
        </section>

        {/* Group Members */}
        {isGroup && (
          <section
            aria-label="Group participants"
            className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider divide-y divide-light-divider dark:divide-dark-divider"
          >
            <div className="px-md py-sm">
              <span className="text-caption-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {(conversation.memberIds?.length || 3) + 1} participants
              </span>
            </div>
            {(conversation.memberIds || ['contact-1', 'contact-2', 'contact-3']).map((mid) => {
              const member = contacts.find((c) => c.id === mid);
              return (
                <ListRow
                  key={mid}
                  size="sm"
                  leading={
                    <Avatar
                      type="user"
                      size="sm"
                      online={member?.isOnline}
                      label={member?.displayName || member?.roleLabel}
                    />
                  }
                  title={
                    member?.displayName ? (
                      <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                        {member.displayName}
                      </span>
                    ) : (
                      <SkeletonBar
                        widthClass={member?.skeletonWidths.name || 'w-28'}
                        heightClass="h-3.5"
                      />
                    )
                  }
                />
              );
            })}
          </section>
        )}

        {/* Media Preview Strip */}
        <section
          aria-label="Shared media"
          className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider px-md py-md flex flex-col gap-sm"
        >
          <button
            type="button"
            onClick={() =>
              setMediaPreview({
                mode: 'view',
                attachmentType: 'image',
                title: 'Shared media',
                subtitle: 'Media, links, and docs',
              })
            }
            className="w-full min-h-tap flex items-center justify-between gap-sm text-left cursor-pointer"
          >
            <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
              Media, links, and docs
            </span>
            <ChevronRight
              className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            />
          </button>

          <div className="grid grid-cols-3 gap-sm">
            {[1, 2, 3].map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() =>
                  setMediaPreview({
                    mode: 'view',
                    attachmentType: 'image',
                    title: `Shared media ${idx}`,
                  })
                }
                aria-label={`Media thumbnail ${idx}`}
                className="aspect-square rounded-card bg-light-chat-canvas dark:bg-dark-incoming-bubble border border-light-divider dark:border-dark-divider flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-primary transition-colors cursor-pointer"
              >
                <ImageIcon className="w-icon h-icon" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>

        {/* Toggles: Mute, Chat lock, Disappearing messages */}
        <section
          aria-label="Chat preferences"
          className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider divide-y divide-light-divider dark:divide-dark-divider"
        >
          <ListRow
            size="sm"
            leading={
              <BellOff
                className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              />
            }
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Mute
              </span>
            }
            trailing={
              <Switch
                checked={conversation.muted}
                onToggle={() => toggleMuteConversation(conversation.id)}
                ariaLabel="Mute notifications"
              />
            }
          />

          <ListRow
            size="sm"
            leading={
              <Lock
                className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              />
            }
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Chat lock
              </span>
            }
            trailing={
              <Switch
                checked={conversation.locked}
                onToggle={() => toggleLockConversation(conversation.id)}
                ariaLabel="Chat lock"
              />
            }
          />

          <ListRow
            size="sm"
            onClick={() => setTimerSheetOpen(true)}
            leading={
              <Timer
                className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              />
            }
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Disappearing messages
              </span>
            }
            subtitle={
              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {timerLabelMap[conversation.disappearingTimer]}
              </span>
            }
            trailing={
              <ChevronRight
                className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              />
            }
          />
        </section>

        {/* Red Actions: Block, Report */}
        <section
          aria-label="Safety actions"
          className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider divide-y divide-light-divider dark:divide-dark-divider"
        >
          {!isGroup && contact && (
            <ListRow
              size="sm"
              destructive
              onClick={() => {
                if (isBlocked) {
                  toggleBlockContact(contact.id);
                } else {
                  openDialog({
                    title: 'Block contact?',
                    description:
                      'Blocked contacts will no longer be able to call you or send you messages.',
                    confirmLabel: 'Block',
                    destructive: true,
                    onConfirm: () => toggleBlockContact(contact.id),
                  });
                }
              }}
              leading={<Ban className="w-icon h-icon text-error" aria-hidden="true" />}
              title={
                <span className="text-body-medium text-error">
                  {isBlocked ? 'Unblock' : 'Block'}
                </span>
              }
            />
          )}

          <ListRow
            size="sm"
            destructive
            onClick={() =>
              openDialog({
                title: isGroup ? 'Report group?' : 'Report contact?',
                description:
                  'The last 5 messages from this conversation will be reviewed for safety.',
                confirmLabel: 'Report',
                destructive: true,
                onConfirm: () => showToast('Report submitted'),
              })
            }
            leading={<Flag className="w-icon h-icon text-error" aria-hidden="true" />}
            title={<span className="text-body-medium text-error">Report</span>}
          />
        </section>
      </main>

      {/* Disappearing Timer Sheet */}
      <Sheet
        open={timerSheetOpen}
        onClose={() => setTimerSheetOpen(false)}
        title="Message timer"
        ariaLabel="Disappearing messages timer"
      >
        <div className="flex flex-col gap-xs pt-xs">
          {(['off', '24h', '7d', '90d'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                setDisappearingTimer(conversation.id, opt);
                setTimerSheetOpen(false);
              }}
              className={`w-full min-h-control px-md rounded-card flex items-center justify-between text-left cursor-pointer ${
                conversation.disappearingTimer === opt
                  ? 'bg-primary-soft dark:bg-primary/20 text-primary-dark dark:text-primary'
                  : 'hover:bg-light-background dark:hover:bg-dark-incoming-bubble text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              <span className="text-body-medium">{timerLabelMap[opt]}</span>
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  );
};
