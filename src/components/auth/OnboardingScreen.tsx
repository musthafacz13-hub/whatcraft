import React, { useState } from 'react';
import { Lock, MessagesSquare, PhoneCall } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../common/UI';

const STEPS = [
  {
    icon: MessagesSquare,
    title: 'Fast, clean messaging',
    helper: 'Stay connected across conversations, groups, and updates.',
  },
  {
    icon: Lock,
    title: 'Private by design',
    helper: 'Control read receipts, disappearing timers, and locked chats.',
  },
  {
    icon: PhoneCall,
    title: 'Voice and video calls',
    helper: 'Start crystal-clear calls or share instant call links anytime.',
  },
];

export const OnboardingScreen: React.FC = () => {
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState(0);

  const current = STEPS[step];
  const Icon = current.icon;

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      completeOnboarding();
    }
  };

  return (
    <div className="min-h-dvh-screen overflow-y-auto flex flex-col justify-between bg-light-surface dark:bg-dark-background md:items-center md:justify-center md:p-xl">
      <div className="flex-1 md:flex-none flex flex-col justify-between w-full md:max-w-frame-md md:min-h-auth md:rounded-card md:border md:border-light-divider md:dark:border-dark-divider md:bg-light-surface md:dark:bg-dark-surface md:shadow-surface px-lg pt-safe pb-safe-lg">
        {/* Top Action Bar */}
        <header className="flex items-center justify-end pt-md">
          <Button variant="ghost" size="tap" onClick={completeOnboarding}>
            Skip
          </Button>
        </header>

        {/* Center Illustration, Title, Helper & Page Dots */}
        <main className="flex-1 flex flex-col items-center justify-center gap-xl py-lg">
          <div
            className="w-full max-w-illus aspect-square rounded-card bg-light-background dark:bg-dark-surface border border-light-divider dark:border-dark-divider p-lg flex flex-col items-center justify-center gap-md"
            aria-hidden="true"
          >
            <div className="w-14 h-14 rounded-full bg-primary-soft dark:bg-primary/20 text-primary-dark dark:text-primary flex items-center justify-center">
              <Icon className="w-icon h-icon" />
            </div>

            <div className="w-full flex flex-col gap-sm">
              <div className="self-start w-4/5 bg-light-incoming-bubble dark:bg-dark-incoming-bubble border border-light-divider dark:border-dark-divider rounded-bubble rounded-tl-sm px-md py-sm shadow-surface flex flex-col gap-xs">
                <span className="block w-full h-2.5 rounded-full bg-light-divider dark:bg-dark-divider" />
                <span className="block w-2/3 h-2.5 rounded-full bg-light-divider dark:bg-dark-divider" />
              </div>

              <div className="self-end w-3/4 bg-light-outgoing-bubble dark:bg-dark-outgoing-bubble rounded-bubble rounded-tr-sm px-md py-sm shadow-surface flex flex-col gap-xs">
                <span className="block w-full h-2.5 rounded-full bg-primary/25 dark:bg-primary/30" />
              </div>
            </div>
          </div>

          {/* Title & Helper */}
          <div className="w-full flex flex-col items-center text-center gap-sm max-w-frame-xs">
            <h1 className="font-heading text-heading text-light-on-surface dark:text-dark-on-surface text-balance">
              {current.title}
            </h1>
            <p className="text-body text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {current.helper}
            </p>
          </div>

          {/* Interactive Page Dots with 44px touch targets */}
          <div
            className="flex items-center justify-center gap-xs"
            role="tablist"
            aria-label={`Step ${step + 1} of ${STEPS.length}`}
          >
            {STEPS.map((s, idx) => (
              <button
                key={s.title}
                type="button"
                role="tab"
                aria-selected={idx === step}
                aria-label={`Step ${idx + 1}`}
                onClick={() => setStep(idx)}
                className="inline-flex items-center justify-center w-tap h-tap rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span
                  className={`h-2 rounded-full transition-all duration-state-change ${
                    idx === step
                      ? 'w-6 bg-primary-dark dark:bg-primary'
                      : 'w-2 bg-light-divider dark:bg-dark-divider'
                  }`}
                />
              </button>
            ))}
          </div>
        </main>

        {/* Bottom Primary Action */}
        <footer className="pb-sm">
          <Button variant="primary" fullWidth onClick={handleNext}>
            {step === STEPS.length - 1 ? 'Get Started' : 'Next'}
          </Button>
        </footer>
      </div>
    </div>
  );
};
