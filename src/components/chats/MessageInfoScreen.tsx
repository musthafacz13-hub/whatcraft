import React from 'react';
import { CheckCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppBar, ListRow } from '../common/UI';

export const MessageInfoScreen: React.FC<{ isDesktopPane?: boolean }> = ({
  isDesktopPane = false,
}) => {
  const { inspectedMessage, goBack } = useApp();

  const timeString = inspectedMessage?.timeLabel || 'Today';
  const bodyLabel =
    inspectedMessage?.text || inspectedMessage?.attachment?.label || 'Message';

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full overflow-hidden bg-light-background dark:bg-dark-background">
      <AppBar title="Message info" onBack={isDesktopPane ? undefined : goBack} backLabel="Back" />

      <main className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-md pb-safe">
        {/* Preview Canvas */}
        <section className="bg-light-chat-canvas dark:bg-dark-chat-canvas px-md py-lg border-b border-light-divider dark:border-dark-divider flex flex-col">
          <article className="self-end max-w-bubble bg-light-outgoing-bubble dark:bg-dark-outgoing-bubble px-md py-sm rounded-bubble rounded-tr-sm shadow-surface flex flex-col gap-xs">
            <p className="text-message text-light-on-surface dark:text-dark-on-surface break-words">
              {bodyLabel}
            </p>
            <div className="flex items-center justify-end gap-xs mt-xs">
              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {timeString}
              </span>
              <CheckCheck className="w-icon-sm h-icon-sm text-read-tick" aria-hidden="true" />
            </div>
          </article>
        </section>

        {/* Read & Delivered Status Cards */}
        <section className="bg-light-surface dark:bg-dark-surface border-y border-light-divider dark:border-dark-divider divide-y divide-light-divider dark:divide-dark-divider">
          <ListRow
            size="md"
            leading={<CheckCheck className="w-icon h-icon text-read-tick" aria-hidden="true" />}
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Read
              </span>
            }
            trailing={
              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {inspectedMessage?.status === 'read' ? timeString : 'Pending'}
              </span>
            }
          />

          <ListRow
            size="md"
            leading={
              <CheckCheck
                className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              />
            }
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                Delivered
              </span>
            }
            trailing={
              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {timeString}
              </span>
            }
          />
        </section>
      </main>
    </div>
  );
};

