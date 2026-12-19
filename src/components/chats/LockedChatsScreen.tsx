import React, { useState } from 'react';
import { Delete, Lock, Unlock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../common/Avatar';
import { EmptyStateCard } from '../common/Dialogs';
import { ChatListSkeleton } from '../common/SkeletonText';
import { AppBar, Button } from '../common/UI';

export const LockedChatsScreen: React.FC<{ isDesktopPane?: boolean }> = ({
  isDesktopPane = false,
}) => {
  const {
    goBack,
    isLoading,
    conversations,
    getContactById,
    openConversation,
    lockedUnlocked,
    setLockedUnlocked,
    lockedPin,
    toggleLockConversation,
  } = useApp();

  const [pinInput, setPinInput] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const lockedChats = conversations.filter((c) => c.locked);

  const handleDigit = (d: string) => {
    if (pinInput.length >= 4) return;
    const next = pinInput + d;
    setPinInput(next);
    setErrorMsg(null);
    if (next.length === 4) {
      if (next === lockedPin) {
        setLockedUnlocked(true);
      } else {
        setErrorMsg(`Incorrect passcode. Default is ${lockedPin}.`);
        setPinInput('');
      }
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full overflow-hidden bg-light-surface dark:bg-dark-surface">
      <AppBar
        title="Locked chats"
        onBack={isDesktopPane ? undefined : goBack}
        backLabel="Back"
        rightSlot={
          lockedUnlocked ? (
            <Button
              variant="ghost"
              size="tap"
              onClick={() => {
                setLockedUnlocked(false);
                setPinInput('');
              }}
              className="text-primary-dark dark:text-primary"
            >
              Lock folder
            </Button>
          ) : undefined
        }
      />

      {!lockedUnlocked ? (
        <main className="flex-1 min-h-0 overflow-y-auto flex flex-col justify-between">
          <div className="flex-1 flex flex-col items-center justify-center px-lg py-xl gap-lg text-center">
            <div className="w-16 h-16 rounded-full bg-primary-soft dark:bg-primary/20 text-primary-dark dark:text-primary flex items-center justify-center shrink-0">
              <Lock className="w-icon h-icon" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-xs max-w-frame-xs w-full">
              <h2 className="font-title text-title text-light-on-surface dark:text-dark-on-surface">
                Enter chat lock passcode
              </h2>
              <p className="text-body text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Enter your 4-digit passcode (default: {lockedPin})
              </p>
            </div>

            <div className="flex items-center gap-md" aria-label="Passcode dots">
              {[0, 1, 2, 3].map((idx) => (
                <span
                  key={idx}
                  className={`w-4 h-4 rounded-full border-2 transition-colors ${
                    idx < pinInput.length
                      ? 'bg-primary-dark border-primary-dark'
                      : 'border-light-divider dark:border-dark-divider'
                  }`}
                />
              ))}
            </div>

            {errorMsg && <p className="text-caption-medium text-error">{errorMsg}</p>}
          </div>

          {/* Numeric Keypad */}
          <section
            aria-label="Passcode keypad"
            className="shrink-0 bg-light-chat-canvas dark:bg-dark-background border-t border-light-divider dark:border-dark-divider p-sm pb-safe"
          >
            <div className="grid grid-cols-3 gap-xs max-w-frame-md mx-auto">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleDigit(n)}
                  className="min-h-control rounded-DEFAULT bg-light-surface dark:bg-dark-incoming-bubble shadow-surface font-title text-title text-light-on-surface dark:text-dark-on-surface tabular-nums cursor-pointer"
                >
                  {n}
                </button>
              ))}
              <div aria-hidden="true" />
              <button
                type="button"
                onClick={() => handleDigit('0')}
                className="min-h-control rounded-DEFAULT bg-light-surface dark:bg-dark-incoming-bubble shadow-surface font-title text-title text-light-on-surface dark:text-dark-on-surface tabular-nums cursor-pointer"
              >
                0
              </button>
              <button
                type="button"
                aria-label="Backspace"
                onClick={() => setPinInput((p) => p.slice(0, -1))}
                className="min-h-control rounded-DEFAULT flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer"
              >
                <Delete className="w-icon h-icon" aria-hidden="true" />
              </button>
            </div>
          </section>
        </main>
      ) : (
        <main className="flex-1 min-h-0 overflow-y-auto flex flex-col divide-y divide-light-divider dark:divide-dark-divider pb-safe">
          {isLoading ? (
            <ChatListSkeleton count={4} />
          ) : lockedChats.length > 0 ? (
            lockedChats.map((conv) => {
              const contact = getContactById(conv.contactId);
              const name = conv.title || contact?.displayName || contact?.roleLabel || 'Locked chat';
              const lastMsg = conv.messages[conv.messages.length - 1];
              const previewText =
                lastMsg?.text || lastMsg?.attachment?.label || 'No messages yet';
              return (
                <div
                  key={conv.id}
                  className="flex items-center justify-between gap-md px-md py-sm min-h-row-lg hover:bg-light-background dark:hover:bg-dark-incoming-bubble/60 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => openConversation(conv.id)}
                    className="flex-1 flex items-center gap-md text-left min-w-0 min-h-tap cursor-pointer"
                  >
                    <Avatar
                      type={conv.type === 'group' ? 'group' : 'user'}
                      size="md"
                      label={name}
                    />
                    <div className="flex flex-col gap-xs min-w-0 flex-1">
                      <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                        {name}
                      </span>
                      <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {previewText}
                      </span>
                    </div>
                  </button>
                  <Button
                    variant="icon"
                    aria-label="Unlock chat"
                    onClick={() => toggleLockConversation(conv.id)}
                    className="text-primary-dark dark:text-primary shrink-0"
                  >
                    <Unlock className="w-icon h-icon" aria-hidden="true" />
                  </Button>
                </div>
              );
            })
          ) : (
            <EmptyStateCard
              icon={Lock}
              title="No locked chats"
              description="Lock any conversation from Contact info to keep it protected behind your passcode."
            />
          )}
        </main>
      )}
    </div>
  );
};

