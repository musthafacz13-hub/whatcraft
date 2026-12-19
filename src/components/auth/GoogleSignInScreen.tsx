import React, { useState } from 'react';
import { ArrowLeft, Check, ChevronRight, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button, Input, ListRow } from '../common/UI';

const ROLE_ACCOUNTS = [
  { id: 'acct-1', label: 'Primary Account', sublabel: 'primary@example.com' },
  { id: 'acct-2', label: 'Workspace Account', sublabel: 'workspace@example.com' },
];

export const GoogleSignInScreen: React.FC = () => {
  const { goBack, completeAuth, setPendingAuthEmail } = useApp();
  const [selectedId, setSelectedId] = useState<string>('acct-1');
  const [customEmail, setCustomEmail] = useState('');

  const handleConfirm = () => {
    const chosen = ROLE_ACCOUNTS.find((a) => a.id === selectedId);
    setPendingAuthEmail(customEmail.trim() || chosen?.sublabel || 'account@example.com');
    completeAuth(false);
  };

  return (
    <div className="min-h-dvh-screen overflow-y-auto flex flex-col justify-between bg-light-surface dark:bg-dark-background md:items-center md:justify-center md:p-xl">
      <div className="flex-1 md:flex-none flex flex-col w-full md:max-w-frame-md md:rounded-card md:border md:border-light-divider md:dark:border-dark-divider md:bg-light-surface md:dark:bg-dark-surface md:shadow-surface">
        <header className="flex items-center px-md pt-safe pb-sm">
          <div className="pt-md">
            <Button variant="icon" aria-label="Go back" onClick={goBack}>
              <ArrowLeft className="w-icon h-icon" aria-hidden="true" />
            </Button>
          </div>
        </header>

        <main className="flex-1 flex flex-col gap-lg px-lg pt-md pb-2xl">
          <div className="flex flex-col gap-xs">
            <div className="flex items-center gap-sm">
              <svg className="w-icon h-icon text-light-on-surface dark:text-dark-on-surface" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              <h1 className="font-heading text-heading text-light-on-surface dark:text-dark-on-surface">
                Choose an account
              </h1>
            </div>
            <p className="text-body text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Continue to Whatscraft using your Google account.
            </p>
          </div>

          <div className="flex flex-col divide-y divide-light-divider dark:divide-dark-divider border border-light-divider dark:border-dark-divider rounded-card overflow-hidden">
            {ROLE_ACCOUNTS.map((acct) => {
              const selected = selectedId === acct.id && !customEmail;
              return (
                <ListRow
                  key={acct.id}
                  size="md"
                  selected={selected}
                  onClick={() => {
                    setSelectedId(acct.id);
                    setCustomEmail('');
                  }}
                  leading={
                    <div className="w-10 h-10 rounded-full bg-light-chat-canvas dark:bg-dark-incoming-bubble text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center shrink-0">
                      <User className="w-icon h-icon" aria-hidden="true" />
                    </div>
                  }
                  title={
                    <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                      {acct.label}
                    </span>
                  }
                  subtitle={
                    <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {acct.sublabel}
                    </span>
                  }
                  trailing={
                    selected ? (
                      <span className="w-6 h-6 rounded-full bg-primary-dark text-light-surface flex items-center justify-center shrink-0">
                        <Check className="w-icon-sm h-icon-sm" aria-hidden="true" />
                      </span>
                    ) : (
                      <ChevronRight
                        className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                        aria-hidden="true"
                      />
                    )
                  }
                />
              );
            })}
          </div>

          <Input
            id="google-custom-email"
            type="email"
            label="Or enter another account email"
            placeholder="account@example.com"
            value={customEmail}
            onChange={(e) => setCustomEmail(e.target.value)}
          />

          <Button variant="primary" fullWidth onClick={handleConfirm}>
            Continue as selected account
          </Button>
        </main>
      </div>
    </div>
  );
};
