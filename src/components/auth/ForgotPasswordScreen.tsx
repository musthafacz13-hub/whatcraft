import React, { useState } from 'react';
import { ArrowLeft, KeyRound } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button, Input } from '../common/UI';

export const ForgotPasswordScreen: React.FC = () => {
  const { goBack, replaceScreen, showToast } = useApp();
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [identifier, setIdentifier] = useState('');
  const [code, setCode] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setErrorMsg('Enter your phone number or email.');
      return;
    }
    setErrorMsg(null);
    setStep('reset');
    showToast('Recovery code sent');
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().length < 4) {
      setErrorMsg('Enter the recovery code.');
      return;
    }
    if (newPass.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (newPass !== confirmPass) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    showToast('Password updated. Please sign in.');
    replaceScreen('login');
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
            <KeyRound className="w-icon h-icon" aria-hidden="true" />
          </div>

          {step === 'request' ? (
            <form onSubmit={handleRequestSubmit} className="flex flex-col gap-md">
              <div className="flex flex-col gap-xs">
                <h1 className="font-heading text-heading text-light-on-surface dark:text-dark-on-surface">
                  Forgot password
                </h1>
                <p className="text-body text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Enter your account email or phone number to receive a reset code.
                </p>
              </div>

              <Input
                id="recovery-id"
                type="text"
                label="Email or phone"
                placeholder="Phone or email"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  setErrorMsg(null);
                }}
                error={errorMsg}
              />

              <Button type="submit" variant="primary" fullWidth>
                Send reset code
              </Button>
            </form>
          ) : (
            <form onSubmit={handleResetSubmit} className="flex flex-col gap-md">
              <div className="flex flex-col gap-xs">
                <h1 className="font-heading text-heading text-light-on-surface dark:text-dark-on-surface">
                  Reset password
                </h1>
                <p className="text-body text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Enter the recovery code and choose a new password.
                </p>
              </div>

              <Input
                id="recovery-code"
                type="text"
                label="Recovery code"
                placeholder="Enter code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="tabular-nums"
              />

              <Input
                id="new-password"
                type="password"
                label="New password"
                placeholder="Minimum 6 characters"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
              />

              <Input
                id="confirm-password"
                type="password"
                label="Confirm password"
                placeholder="Repeat new password"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                error={errorMsg}
              />

              <Button type="submit" variant="primary" fullWidth>
                Save new password
              </Button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
};
