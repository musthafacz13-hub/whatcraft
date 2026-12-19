import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button, Input } from '../common/UI';

export const MagicLinkScreen: React.FC = () => {
  const { goBack, pendingAuthEmail, setPendingAuthEmail, completeAuth, showToast } = useApp();
  const [email, setEmail] = useState(pendingAuthEmail);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Enter a valid email address.');
      return;
    }
    setErrorMsg(null);
    setPendingAuthEmail(email.trim());
    setSent(true);
    showToast('Magic link dispatched');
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
          <div className="w-12 h-12 rounded-card bg-primary-soft dark:bg-primary/20 text-primary-dark dark:text-primary flex items-center justify-center">
            {sent ? (
              <CheckCircle2 className="w-icon h-icon" aria-hidden="true" />
            ) : (
              <Mail className="w-icon h-icon" aria-hidden="true" />
            )}
          </div>

          {!sent ? (
            <>
              <div className="flex flex-col gap-xs">
                <h1 className="font-heading text-heading text-light-on-surface dark:text-dark-on-surface">
                  Sign in with magic link
                </h1>
                <p className="text-body text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  We will send a one-time sign-in link to your email address.
                </p>
              </div>

              <form onSubmit={handleSend} className="flex flex-col gap-md">
                <Input
                  id="magic-email"
                  type="email"
                  label="Email address"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrorMsg(null);
                  }}
                  error={errorMsg}
                />

                <Button type="submit" variant="primary" fullWidth>
                  Send magic link
                </Button>
              </form>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-xs">
                <h1 className="font-heading text-heading text-light-on-surface dark:text-dark-on-surface">
                  Check your inbox
                </h1>
                <p className="text-body text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  A sign-in link was sent to{' '}
                  <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                    {email}
                  </span>
                  .
                </p>
              </div>

              <div className="flex flex-col gap-sm">
                <Button variant="primary" fullWidth onClick={() => completeAuth(false)}>
                  Open magic link &amp; continue
                </Button>
                <Button variant="outline" size="tap" fullWidth onClick={() => setSent(false)}>
                  Use another email
                </Button>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};
