import React, { useState } from 'react';
import { ArrowRight, Check, User, Users, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../common/Avatar';
import { EmptyStateCard } from '../common/Dialogs';
import { ContactsListSkeleton } from '../common/SkeletonText';
import { AppBar, Button, Input, ListRow, SearchInput } from '../common/UI';

export const NewGroupScreen: React.FC<{ isDesktopPanel?: boolean }> = () => {
  const { isLoading, contacts, createGroupChat, goBack, navigate, showToast } = useApp();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [step, setStep] = useState<'members' | 'subject'>('members');
  const [groupSubject, setGroupSubject] = useState('');

  const toggleMember = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const filteredContacts = contacts.filter((c) => {
    if (!query.trim()) return true;
    return (c.displayName || c.roleLabel).toLowerCase().includes(query.toLowerCase());
  });

  const handleNext = () => {
    if (selectedIds.length === 0) {
      showToast('Select at least one member');
      return;
    }
    setStep('subject');
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createGroupChat(groupSubject, selectedIds);
  };

  if (step === 'subject') {
    return (
      <div className="flex-1 min-h-0 h-full overflow-hidden flex flex-col bg-light-surface dark:bg-dark-surface">
        <AppBar
          title="New group"
          subtitle="Add subject"
          onBack={() => setStep('members')}
          backLabel="Back to member selection"
        />

        <form onSubmit={handleCreate} className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-lg px-lg py-lg pb-safe-lg">
          <div className="flex items-center gap-md">
            <div className="w-14 h-14 rounded-full bg-primary-soft dark:bg-primary/20 text-primary-dark dark:text-primary flex items-center justify-center shrink-0">
              <Users className="w-icon h-icon" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0">
              <Input
                id="group-subject"
                type="text"
                autoFocus
                maxLength={40}
                label="Group subject"
                placeholder="Type group subject here…"
                value={groupSubject}
                onChange={(e) => setGroupSubject(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-sm">
            <span className="text-caption-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Participants: {selectedIds.length}
            </span>
            <div className="flex flex-wrap gap-sm">
              {selectedIds.map((id) => {
                const c = contacts.find((x) => x.id === id);
                return (
                  <div
                    key={id}
                    className="inline-flex items-center gap-xs px-md py-xs min-h-tap rounded-full bg-primary-soft dark:bg-primary/20 border border-light-divider dark:border-dark-divider"
                  >
                    <User className="w-icon-sm h-icon-sm text-primary-dark dark:text-primary" aria-hidden="true" />
                    <span className="text-caption-medium text-light-on-surface dark:text-dark-on-surface">
                      {c?.displayName || c?.roleLabel || 'Member'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <Button type="submit" variant="primary" fullWidth className="mt-auto">
            Create group
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="relative flex-1 min-h-0 h-full overflow-hidden flex flex-col bg-light-surface dark:bg-dark-surface">
      <AppBar
        title="New group"
        subtitle={`${selectedIds.length} selected`}
        onBack={goBack}
        backLabel="Back to new chat"
        bottomSlot={
          <>
            {selectedIds.length > 0 && (
              <div
                className="flex items-center gap-sm py-xs overflow-x-auto"
                role="list"
                aria-label="Selected members"
              >
                {selectedIds.map((id) => {
                  const contact = contacts.find((c) => c.id === id);
                  return (
                    <button
                      key={id}
                      type="button"
                      role="listitem"
                      aria-label="Remove selected member"
                      onClick={() => toggleMember(id)}
                      className="inline-flex items-center gap-xs pl-xs pr-sm py-xs min-h-tap rounded-full bg-primary-soft dark:bg-primary/20 border border-light-divider dark:border-dark-divider shrink-0 cursor-pointer"
                    >
                      <span className="w-7 h-7 rounded-full bg-light-surface dark:bg-dark-surface text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center">
                        <User className="w-icon-sm h-icon-sm" aria-hidden="true" />
                      </span>
                      <span className="text-caption-medium text-light-on-surface dark:text-dark-on-surface">
                        {contact?.displayName || contact?.roleLabel || 'Contact'}
                      </span>
                      <X
                        className="w-icon-sm h-icon-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            <SearchInput
              id="group-member-search"
              aria-label="Search contacts"
              placeholder="Search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </>
        }
      />

      {/* Contact Rows with Checkbox Circles */}
      <main
        className="flex-1 min-h-0 flex flex-col divide-y divide-light-divider dark:divide-dark-divider overflow-y-auto pb-tab-clear"
        role="list"
        aria-label="Contacts"
      >
        {isLoading ? (
          <ContactsListSkeleton />
        ) : filteredContacts.length > 0 ? (
          filteredContacts.map((contact) => {
            const checked = selectedIds.includes(contact.id);
            return (
              <ListRow
                key={contact.id}
                role="listitem"
                size="md"
                selected={checked}
                ariaPressed={checked}
                onClick={() => toggleMember(contact.id)}
                leading={
                  <Avatar
                    type="user"
                    size="md"
                    label={contact.displayName || contact.roleLabel}
                  />
                }
                title={
                  <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                    {contact.displayName || contact.roleLabel}
                  </span>
                }
                subtitle={
                  <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {contact.aboutLabel || contact.phoneLabel || 'Available'}
                  </span>
                }
                trailing={
                  checked ? (
                    <span className="w-6 h-6 rounded-full bg-primary-dark text-light-surface flex items-center justify-center shrink-0">
                      <Check className="w-icon-sm h-icon-sm" aria-hidden="true" />
                    </span>
                  ) : (
                    <span className="w-6 h-6 rounded-full border-2 border-light-divider dark:border-dark-divider bg-light-surface dark:bg-dark-surface shrink-0" />
                  )
                }
              />
            );
          })
        ) : (
          <EmptyStateCard
            icon={Users}
            title="No contacts available"
            description="Add a contact first before creating a group."
            actionLabel="Go to New chat"
            onAction={() => navigate('new-chat')}
          />
        )}
      </main>

      {/* Floating Green Next Arrow Button */}
      {contacts.length > 0 && (
        <button
          type="button"
          aria-label="Next"
          onClick={handleNext}
          className="absolute fab-bottom z-20 inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary-dark text-light-surface shadow-elevated transition-colors hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 cursor-pointer"
        >
          <ArrowRight className="w-icon h-icon" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
