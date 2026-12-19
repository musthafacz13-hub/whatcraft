import React, { useState } from 'react';
import { Check, MessageSquare, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../common/Avatar';
import { EmptyStateCard } from '../common/Dialogs';
import { AppBar, ListRow, SearchInput } from '../common/UI';

export const ForwardScreen: React.FC<{ isDesktopPane?: boolean }> = ({
  isDesktopPane = false,
}) => {
  const {
    conversations,
    getContactById,
    forwardingMessage,
    forwardMessageToConversations,
    goBack,
  } = useApp();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [query, setQuery] = useState('');

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const filtered = conversations.filter((c) => {
    if (!query.trim()) return true;
    const contact = getContactById(c.contactId);
    const label = (c.title || contact?.displayName || contact?.roleLabel || 'Group').toLowerCase();
    return label.includes(query.toLowerCase());
  });

  return (
    <div className="relative flex flex-col flex-1 min-h-0 h-full overflow-hidden bg-light-surface dark:bg-dark-surface">
      <AppBar
        title="Forward to…"
        subtitle={selectedIds.length > 0 ? `${selectedIds.length} selected` : undefined}
        onBack={isDesktopPane ? undefined : goBack}
        backLabel="Back"
        bottomSlot={
          <SearchInput
            aria-label="Search chats"
            placeholder="Search chats"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        }
      />

      <main className="flex-1 min-h-0 overflow-y-auto divide-y divide-light-divider dark:divide-dark-divider pb-tab-clear">
        {filtered.length > 0 ? (
          filtered.map((conv) => {
            const contact = getContactById(conv.contactId);
            const displayName =
              conv.title || contact?.displayName || contact?.roleLabel || 'Group chat';
            const isSelected = selectedIds.includes(conv.id);

            return (
              <ListRow
                key={conv.id}
                size="md"
                selected={isSelected}
                onClick={() => toggleId(conv.id)}
                leading={
                  <Avatar
                    type={conv.type === 'group' ? 'group' : 'user'}
                    size="md"
                    label={displayName}
                  />
                }
                title={
                  <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                    {displayName}
                  </span>
                }
                trailing={
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-primary-dark text-light-surface'
                        : 'border-2 border-light-divider dark:border-dark-divider bg-light-surface dark:bg-dark-surface'
                    }`}
                  >
                    {isSelected && <Check className="w-icon-sm h-icon-sm" aria-hidden="true" />}
                  </span>
                }
              />
            );
          })
        ) : (
          <EmptyStateCard
            icon={MessageSquare}
            title="No matching chats"
            description="Try a different search term or start a new conversation first."
          />
        )}
      </main>

      {selectedIds.length > 0 && forwardingMessage && (
        <button
          type="button"
          aria-label="Send forwarded message"
          onClick={() => {
            forwardMessageToConversations(forwardingMessage, selectedIds);
            goBack();
          }}
          className="absolute fab-bottom z-20 inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary-dark text-light-surface shadow-elevated hover:bg-primary transition-colors cursor-pointer"
        >
          <Send className="w-icon h-icon" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

