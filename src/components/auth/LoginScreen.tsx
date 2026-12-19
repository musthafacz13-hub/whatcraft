import React, { useState } from 'react';
import { ChevronDown, Globe, Mail, MessageCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { COUNTRY_CODES } from '../../data/initialState';
import { Button, Input, ListRow, Sheet } from '../common/UI';

export const LoginScreen: React.FC = () => {
  const {
    pendingAuthPhone,
    setPendingAuthPhone,
    pendingAuthCountryCode,
    setPendingAuthCountryCode,
    navigate,
    openDialog,
  } = useApp();

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [countrySheetOpen, setCountrySheetOpen] = useState(false);

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = pendingAuthPhone.replace(/\D/g, '');
    if (digits.length < 4) {
      setErrorMsg('Enter at least 4 digits to continue.');
      return;
    }
    setErrorMsg(null);
    navigate('verify-otp');
  };

  return (
    <div className="min-h-dvh-screen overflow-y-auto flex flex-col justify-between bg-light-surface dark:bg-dark-background md:items-center md:justify-center md:p-xl">
      <div className="flex-1 md:flex-none flex flex-col justify-between w-full md:max-w-frame-md md:rounded-card md:border md:border-light-divider md:dark:border-dark-divider md:bg-light-surface md:dark:bg-dark-surface md:shadow-surface overflow-hidden">
        <main className="flex-1 flex flex-col gap-lg px-lg pt-safe pb-lg">
          {/* Logo & Title */}
          <header className="flex flex-col gap-md pt-xl">
            <div
              className="w-12 h-12 rounded-card bg-primary-dark text-light-surface flex items-center justify-center shadow-surface"
              aria-hidden="true"
            >
              <MessageCircle className="w-icon h-icon" />
            </div>

            <div className="flex flex-col gap-xs">
              <h1 className="font-heading text-heading text-light-on-surface dark:text-dark-on-surface text-balance">
                Sign in to Whatscraft
              </h1>
              <p className="text-body text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Verify your phone number or continue with another method.
              </p>
            </div>
          </header>

          {/* Phone Input with Country-Code Selector */}
          <form onSubmit={handleContinue} aria-label="Phone sign in" className="flex flex-col gap-md">
            <div className="grid auth-phone-grid gap-sm items-start">
              <button
                type="button"
                aria-label="Select country code"
                onClick={() => setCountrySheetOpen(true)}
                className="min-h-control min-w-tap px-md rounded-card bg-light-background dark:bg-dark-background border border-light-divider dark:border-dark-divider flex items-center justify-center gap-xs text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-chat-canvas dark:hover:bg-dark-incoming-bubble focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              >
                <Globe
                  className="w-icon-sm h-icon-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  aria-hidden="true"
                />
                <span className="text-body-medium tabular-nums">{pendingAuthCountryCode}</span>
                <ChevronDown
                  className="w-icon-sm h-icon-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  aria-hidden="true"
                />
              </button>

              <Input
                id="phone-input"
                type="tel"
                inputMode="tel"
                aria-label="Phone number"
                placeholder="Phone number"
                value={pendingAuthPhone}
                onChange={(e) => {
                  setPendingAuthPhone(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                error={errorMsg}
                className="tabular-nums"
              />
            </div>

            <Button type="submit" variant="primary" fullWidth>
              Continue
            </Button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center justify-center py-xs" role="separator">
            <div className="w-full border-t border-light-divider dark:border-dark-divider" />
            <span className="absolute bg-light-surface dark:bg-dark-surface px-sm text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
              or
            </span>
          </div>

          {/* Alternative Sign-in Methods */}
          <div className="flex flex-col gap-sm">
            <Button
              variant="outline"
              fullWidth
              onClick={() => navigate('google-signin')}
            >
              <svg className="w-icon h-icon shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              <span>Continue with Google</span>
            </Button>

            <Button
              variant="secondary"
              fullWidth
              onClick={() => navigate('magic-link')}
            >
              <Mail
                className="w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              />
              <span>Sign in with Magic Link</span>
            </Button>

            <div className="flex justify-center pt-xs">
              <Button
                variant="ghost"
                size="tap"
                onClick={() => navigate('forgot-password')}
                className="text-primary-dark dark:text-primary hover:underline"
              >
                Forgot or reset password?
              </Button>
            </div>
          </div>
        </main>

        {/* Sticky Bottom Terms Link */}
        <footer className="sticky bottom-0 z-10 bg-light-surface dark:bg-dark-surface border-t border-light-divider dark:border-dark-divider px-lg pt-sm pb-safe flex items-center justify-center">
          <Button
            variant="ghost"
            size="tap"
            onClick={() =>
              openDialog({
                title: 'Terms & Privacy Policy',
                description:
                  'Whatscraft stores your messages, contacts, and preferences securely. You can manage read receipts, disappearing messages, and blocked contacts anytime from Settings.',
                confirmLabel: 'Got it',
                cancelLabel: 'Close',
                onConfirm: () => {},
              })
            }
            className="text-caption underline"
          >
            Terms &amp; Privacy Policy
          </Button>
        </footer>
      </div>

      {/* Country Code Picker Sheet */}
      <Sheet
        open={countrySheetOpen}
        onClose={() => setCountrySheetOpen(false)}
        title="Country code"
        ariaLabel="Select country code"
      >
        <div className="divide-y divide-light-divider dark:divide-dark-divider">
          {COUNTRY_CODES.map((c) => (
            <ListRow
              key={c.code}
              size="sm"
              onClick={() => {
                setPendingAuthCountryCode(c.code);
                setCountrySheetOpen(false);
              }}
              title={
                <span className="text-body text-light-on-surface dark:text-dark-on-surface">
                  {c.label}
                </span>
              }
              trailing={
                <span className="text-body-medium text-primary-dark dark:text-primary tabular-nums">
                  {c.code}
                </span>
              }
            />
          ))}
        </div>
      </Sheet>
    </div>
  );
};
