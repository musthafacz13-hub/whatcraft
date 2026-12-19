import React, { useState } from 'react';
import { FileText, Image as ImageIcon, Mic, Search, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../common/Avatar';
import { EmptyStateCard } from '../common/Dialogs';
import { ChatListSkeleton } from '../common/SkeletonText';
import { AppBar, ListRow, SearchInput } from '../common/UI';

type SearchCategory = 'all' | 'photos' | 'documents' | 'audio' | 'contacts';

export const GlobalSearchScreen: React.FC<{ isDesktopPane?: boolean }> = ({
  isDesktopPane = false,
}) => {
  const {
    isLoading,
    conversations,
    contacts,
    getContactById,
    openConversation,
    createOrOpenDirectChat,
    goBack,
  } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SearchCategory>('all');

  const q = query.trim().toLowerCase();

  const matchingConversations = conversations.filter((c) => {
    if (c.locked) return false;
    if (category === 'photos') {
      return c.messages.some((m) => m.attachment?.type === 'image');
    }
    if (category === 'documents') {
      return c.messages.some((m) => m.attachment?.type === 'document');
    }
    if (category === 'audio') {
      return c.messages.some(
        (m) => m.attachment?.type === 'voice' || m.attachment?.type === 'audio'
      );
    }
    if (!q) return true;
    const contact = getContactById(c.contactId);
    const label = (c.title || contact?.displayName || contact?.roleLabel || '').toLowerCase();
    return label.includes(q) || c.messages.some((m) => m.text?.toLowerCase().includes(q));
  });

  const matchingContacts = contacts.filter((c) => {
    if (category !== 'all' && category !== 'contacts') return false;
    if (!q) return true;
    return (c.displayName || c.roleLabel).toLowerCase().includes(q);
  });

  const categories: {
    id: SearchCategory;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'all', label: 'All', icon: Search },
    { id: 'photos', label: 'Photos', icon: ImageIcon },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'audio', label: 'Audio', icon: Mic },
    { id: 'contacts', label: 'Contacts', icon: Users },
  ];

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full overflow-hidden bg-light-surface dark:bg-dark-surface">
      <AppBar
        onBack={isDesktopPane ? undefined : goBack}
        backLabel="Back"
        leftSlot={
          <div className="flex-1 min-w-0">
            <SearchInput
              autoFocus
              aria-label="Search messages, contacts, media"
              placeholder="Search messages, contacts, media"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        }
        bottomSlot={
          <div className="flex items-center gap-xs overflow-x-auto no-scrollbar">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`inline-flex items-center gap-xs min-h-tap px-md rounded-full text-caption-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary-soft dark:bg-primary/25 text-light-on-surface dark:text-dark-on-surface'
                      : 'bg-light-background dark:bg-dark-background border border-light-divider dark:border-dark-divider text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-chat-canvas dark:hover:bg-dark-incoming-bubble'
                  }`}
                >
                  <Icon className="w-icon-sm h-icon-sm" aria-hidden="true" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        }
      />

      <main className="flex-1 min-h-0 overflow-y-auto divide-y divide-light-divider dark:divide-dark-divider pb-safe">
        {isLoading ? (
          <ChatListSkeleton count={5} />
        ) : (
          <>
            {category !== 'contacts' && matchingConversations.length > 0 && (
              <section>
                <div className="px-md py-sm bg-light-background dark:bg-dark-background border-b border-light-divider dark:border-dark-divider">
                  <h2 className="text-caption-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Conversations
                  </h2>
                </div>
                <div className="divide-y divide-light-divider dark:divide-dark-divider">
                  {matchingConversations.map((c) => {
                    const contact = getContactById(c.contactId);
                    const name =
                      c.title || contact?.displayName || contact?.roleLabel || 'Conversation';
                    const lastMsg = c.messages[c.messages.length - 1];
                    const previewText =
                      lastMsg?.text || lastMsg?.attachment?.label || 'No messages yet';
                    return (
                      <ListRow
                        key={c.id}
                        size="md"
                        onClick={() => openConversation(c.id)}
                        leading={
                          <Avatar
                            type={c.type === 'group' ? 'group' : 'user'}
                            size="md"
                            label={name}
                          />
                        }
                        title={
                          <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                            {name}
                          </span>
                        }
                        subtitle={
                          <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                            {previewText}
                          </span>
                        }
                      />
                    );
                  })}
                </div>
              </section>
            )}

            {(category === 'all' || category === 'contacts') && matchingContacts.length > 0 && (
              <section>
                <div className="px-md py-sm bg-light-background dark:bg-dark-background border-b border-light-divider dark:border-dark-divider">
                  <h2 className="text-caption-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Contacts
                  </h2>
                </div>
                <div className="divide-y divide-light-divider dark:divide-dark-divider">
                  {matchingContacts.map((ct) => (
                    <ListRow
                      key={ct.id}
                      size="md"
                      onClick={() => createOrOpenDirectChat(ct.id)}
                      leading={
                        <Avatar
                          type="user"
                          size="md"
                          label={ct.displayName || ct.roleLabel}
                        />
                      }
                      title={
                        <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                          {ct.displayName || ct.roleLabel}
                        </span>
                      }
                      subtitle={
                        ct.phoneLabel ? (
                          <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate tabular-nums">
                            {ct.phoneLabel}
                          </span>
                        ) : undefined
                      }
                    />
                  ))}
                </div>
              </section>
            )}

            {matchingConversations.length === 0 && matchingContacts.length === 0 && (
              <EmptyStateCard
                icon={Search}
                title={q || category !== 'all' ? 'No results found' : 'Nothing to search yet'}
                description={
                  q || category !== 'all'
                    ? 'No conversations, media, or contacts matched your search.'
                    : 'Start a chat or add contacts to search messages and shared media here.'
                }
                actionLabel={q || category !== 'all' ? 'Reset search' : undefined}
                onAction={
                  q || category !== 'all'
                    ? () => {
                        setQuery('');
                        setCategory('all');
                      }
                    : undefined
                }
              />
            )}
          </>
        )}
      </main>
    </div>
  );
};

