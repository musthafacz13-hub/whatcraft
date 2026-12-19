import React, { useState } from 'react';
import { Search, UserPlus, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../common/Avatar';
import { EmptyStateCard } from '../common/Dialogs';
import { SkeletonBar } from '../common/SkeletonText';
import { AppBar, Button, Dialog, Input, ListRow, SearchInput } from '../common/UI';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const NewChatScreen: React.FC = () => {
  const {
    contacts,
    createOrOpenDirectChat,
    createContact,
    goBack,
    navigate,
    requestPermission,
  } = useApp();

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeLetter, setActiveLetter] = useState<string>('A');
  const [newContactModalOpen, setNewContactModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAbout, setNewAbout] = useState('');

  const filteredContacts = contacts.filter((c) => {
    if (!query.trim()) return true;
    const label = (c.displayName || c.roleLabel).toLowerCase();
    return label.includes(query.toLowerCase());
  });

  const handleOpenNewContact = () => {
    requestPermission('contacts', () => {
      setNewContactModalOpen(true);
    });
  };

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = createContact(newName, newPhone, newAbout);
    setNewName('');
    setNewPhone('');
    setNewAbout('');
    setNewContactModalOpen(false);
    createOrOpenDirectChat(created.id);
  };

  return (
    <div className="relative flex flex-col min-h-dvh-screen bg-light-surface dark:bg-dark-surface">
      <AppBar
        title="New chat"
        onBack={goBack}
        backLabel="Back to chats"
        rightSlot={
          <Button
            variant="icon"
            aria-label="Search contacts"
            onClick={() => setSearchOpen((v) => !v)}
          >
            <Search className="w-icon h-icon" aria-hidden="true" />
          </Button>
        }
        bottomSlot={
          searchOpen ? (
            <SearchInput
              autoFocus
              aria-label="Search contacts"
              placeholder="Search contacts"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          ) : undefined
        }
      />

      {/* Main Content */}
      <main className="relative flex-1 flex flex-col overflow-y-auto pb-safe">
        <section
          aria-label="Quick actions"
          className="flex flex-col divide-y divide-light-divider dark:divide-dark-divider"
        >
          <ListRow
            size="md"
            onClick={() => navigate('new-group')}
            leading={
              <span className="w-10 h-10 rounded-full bg-primary-soft dark:bg-primary/20 text-primary-dark dark:text-primary flex items-center justify-center shrink-0">
                <Users className="w-icon h-icon" aria-hidden="true" />
              </span>
            }
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                New group
              </span>
            }
          />

          <ListRow
            size="md"
            onClick={handleOpenNewContact}
            leading={
              <span className="w-10 h-10 rounded-full bg-primary-soft dark:bg-primary/20 text-primary-dark dark:text-primary flex items-center justify-center shrink-0">
                <UserPlus className="w-icon h-icon" aria-hidden="true" />
              </span>
            }
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                New contact
              </span>
            }
          />
        </section>

        {/* Section Header */}
        <div className="px-md py-sm bg-light-background dark:bg-dark-background border-y border-light-divider dark:border-dark-divider">
          <h2 className="text-caption-medium text-light-on-surface dark:text-dark-on-surface">
            Contacts on Whatscraft
          </h2>
        </div>

        {/* Contact Rows */}
        {filteredContacts.length > 0 ? (
          <div className="relative flex flex-1">
            <div
              className="flex-1 flex flex-col divide-y divide-light-divider dark:divide-dark-divider min-w-0"
              role="list"
              aria-label="Contacts"
            >
              {filteredContacts.map((contact) => (
                <ListRow
                  key={contact.id}
                  role="listitem"
                  size="md"
                  onClick={() => createOrOpenDirectChat(contact.id)}
                  leading={
                    <Avatar
                      type="user"
                      size="md"
                      online={contact.isOnline}
                      label={contact.displayName || contact.roleLabel}
                    />
                  }
                  title={
                    contact.displayName ? (
                      <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                        {contact.displayName}
                      </span>
                    ) : (
                      <SkeletonBar
                        widthClass={contact.skeletonWidths.name}
                        heightClass="h-3.5"
                        tone="strong"
                      />
                    )
                  }
                  subtitle={
                    contact.displayName ? (
                      <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {contact.aboutLabel || contact.phoneLabel || 'Available'}
                      </span>
                    ) : (
                      <SkeletonBar
                        widthClass={contact.skeletonWidths.about}
                        heightClass="h-3"
                        tone="subtle"
                      />
                    )
                  }
                />
              ))}
            </div>

            {/* Sticky Alphabet Index on wider panels without overlapping narrow rows */}
            <aside
              aria-label="Alphabet index"
              className="hidden sm:flex flex-col items-center justify-center py-xs px-xs bg-light-surface dark:bg-dark-surface border-l border-light-divider dark:border-dark-divider shrink-0"
            >
              {ALPHABET.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => setActiveLetter(letter)}
                  className={`w-6 h-5 flex items-center justify-center text-caption rounded-full cursor-pointer ${
                    activeLetter === letter
                      ? 'text-caption-medium text-primary-dark dark:text-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {letter}
                </button>
              ))}
            </aside>
          </div>
        ) : (
          <EmptyStateCard
            icon={Users}
            title="No matching contacts"
            description="Add a new contact or clear your search filter."
            actionLabel="New contact"
            onAction={handleOpenNewContact}
          />
        )}
      </main>

      {/* New Contact Dialog */}
      <Dialog
        open={newContactModalOpen}
        onClose={() => setNewContactModalOpen(false)}
        title="New contact"
      >
        <form onSubmit={handleSaveContact} className="flex flex-col gap-md">
          <Input
            id="nc-name"
            type="text"
            required
            label="Name"
            placeholder="Contact name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <Input
            id="nc-phone"
            type="tel"
            label="Phone number"
            placeholder="+1 000 000 0000"
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            className="tabular-nums"
          />
          <Input
            id="nc-about"
            type="text"
            label="Note (optional)"
            placeholder="Role or label"
            value={newAbout}
            onChange={(e) => setNewAbout(e.target.value)}
          />
          <div className="flex justify-end gap-sm pt-xs">
            <Button variant="ghost" size="tap" onClick={() => setNewContactModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="tap">
              Save &amp; chat
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
