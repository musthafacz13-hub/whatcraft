import React, { useEffect, useState } from 'react';
import { ArrowLeft, Delete } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../common/UI';

export const VerifyOtpScreen: React.FC = () => {
  const {
    goBack,
    replaceScreen,
    completeAuth,
    pendingAuthCountryCode,
    pendingAuthPhone,
    showToast,
  } = useApp();

  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState<number>(30);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [secondsLeft]);

  const activeIndex = digits.findIndex((d) => d === '');
  const currentFocusIndex = activeIndex === -1 ? 5 : activeIndex;

  const pushDigit = (num: string) => {
    setErrorMsg(null);
    setDigits((prev) => {
      const idx = prev.findIndex((d) => d === '');
      if (idx === -1) return prev;
      const next = [...prev];
      next[idx] = num;
      return next;
    });
  };

  const popDigit = () => {
    setErrorMsg(null);
    setDigits((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i >= 0; i--) {
        if (next[i] !== '') {
          next[i] = '';
          break;
        }
      }
      return next;
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        pushDigit(e.key);
      } else if (e.key === 'Backspace') {
        popDigit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleVerify = () => {
    const code = digits.join('');
    if (code.length < 6) {
      setErrorMsg('Enter all 6 digits to verify.');
      return;
    }
    completeAuth(false);
  };

  const handleResend = () => {
    setSecondsLeft(30);
    setDigits(['', '', '', '', '', '']);
    setErrorMsg(null);
    showToast('Verification code resent');
  };

  const maskedPhone = pendingAuthPhone
    ? `${pendingAuthCountryCode} ••• ••• ${pendingAuthPhone.slice(-4)}`
    : `${pendingAuthCountryCode} ••• ••• ••••`;

  const formattedTimer = `00:${String(secondsLeft).padStart(2, '0')}`;

  return (
    <div className="min-h-dvh-screen overflow-y-auto flex flex-col justify-between bg-light-surface dark:bg-dark-background md:items-center md:justify-center md:p-xl">
      <div className="flex-1 md:flex-none flex flex-col justify-between w-full md:max-w-frame-md md:rounded-card md:border md:border-light-divider md:dark:border-dark-divider md:bg-light-surface md:dark:bg-dark-surface md:shadow-surface overflow-hidden">
        {/* Top Navigation Bar */}
        <header className="flex items-center px-md pt-safe pb-sm">
          <div className="pt-md">
            <Button variant="icon" aria-label="Go back" onClick={goBack}>
              <ArrowLeft className="w-icon h-icon" aria-hidden="true" />
            </Button>
          </div>
        </header>

        {/* Main OTP Form Area */}
        <main className="flex-1 flex flex-col gap-lg px-lg pt-md pb-lg">
          <div className="flex flex-col gap-xs">
            <h1 className="font-heading text-heading text-light-on-surface dark:text-dark-on-surface text-balance">
              Enter verification code
            </h1>
            <p className="text-body text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Sent to {maskedPhone}
            </p>
          </div>

          {/* Six OTP Boxes */}
          <div className="grid grid-cols-6 gap-xs sm:gap-sm" role="group" aria-label="Six-digit verification code">
            {digits.map((digit, idx) => {
              const isFocused = idx === currentFocusIndex && digit === '';
              return (
                <div
                  key={idx}
                  tabIndex={0}
                  aria-label={`Digit ${idx + 1}${digit ? `: ${digit}` : ''}`}
                  className={`h-12 rounded-card flex items-center justify-center font-title text-title tabular-nums transition-colors ${
                    errorMsg
                      ? 'bg-light-surface dark:bg-dark-surface border-2 border-error text-light-on-surface dark:text-dark-on-surface'
                      : isFocused
                      ? 'bg-light-surface dark:bg-dark-surface border-2 border-primary ring-2 ring-primary/20 text-light-on-surface dark:text-dark-on-surface'
                      : digit
                      ? 'bg-light-surface dark:bg-dark-surface border border-primary/60 text-light-on-surface dark:text-dark-on-surface'
                      : 'bg-light-background dark:bg-dark-background border border-light-divider dark:border-dark-divider text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  {digit ? (
                    <span>{digit}</span>
                  ) : isFocused ? (
                    <span className="w-0.5 h-5 bg-primary-dark" aria-hidden="true" />
                  ) : null}
                </div>
              );
            })}
          </div>

          {errorMsg && (
            <p role="alert" className="text-caption-medium text-error">
              {errorMsg}
            </p>
          )}

          <Button variant="primary" fullWidth onClick={handleVerify}>
            Verify
          </Button>

          {/* Resend Timer & Wrong Number Link */}
          <div className="flex flex-col items-center gap-xs">
            {secondsLeft > 0 ? (
              <p className="text-body text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums py-sm">
                Resend code in {formattedTimer}
              </p>
            ) : (
              <Button
                variant="ghost"
                size="tap"
                onClick={handleResend}
                className="text-primary-dark dark:text-primary hover:underline"
              >
                Resend code
              </Button>
            )}
            <Button
              variant="ghost"
              size="tap"
              onClick={() => replaceScreen('login')}
              className="text-primary-dark dark:text-primary underline"
            >
              Wrong number?
            </Button>
          </div>
        </main>

        {/* Numeric Keypad Area at Bottom */}
        <section
          aria-label="Numeric keypad"
          className="bg-light-chat-canvas dark:bg-dark-background border-t border-light-divider dark:border-dark-divider p-sm pb-safe"
        >
          <div className="grid grid-cols-3 gap-xs">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => pushDigit(num)}
                className="min-h-control rounded-DEFAULT bg-light-surface dark:bg-dark-incoming-bubble shadow-surface flex items-center justify-center font-title text-title text-light-on-surface dark:text-dark-on-surface tabular-nums active:bg-light-background dark:active:bg-dark-surface transition-colors cursor-pointer"
              >
                {num}
              </button>
            ))}
            <div aria-hidden="true" />
            <button
              type="button"
              onClick={() => pushDigit('0')}
              className="min-h-control rounded-DEFAULT bg-light-surface dark:bg-dark-incoming-bubble shadow-surface flex items-center justify-center font-title text-title text-light-on-surface dark:text-dark-on-surface tabular-nums active:bg-light-background dark:active:bg-dark-surface transition-colors cursor-pointer"
            >
              0
            </button>
            <button
              type="button"
              aria-label="Backspace"
              onClick={popDigit}
              className="min-h-control rounded-DEFAULT bg-transparent flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface active:bg-light-surface/60 cursor-pointer"
            >
              <Delete className="w-icon h-icon" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
