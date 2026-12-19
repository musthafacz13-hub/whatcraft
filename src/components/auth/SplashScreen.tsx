import React, { useEffect, useState } from 'react';
import { MessageCircle, Moon, Sun } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SPLASH_LOGO_URL } from '../../data/initialState';
import { Button } from '../common/UI';

export const SplashScreen: React.FC = () => {
  const { isAuthenticated, hasSeenOnboarding, replaceScreen, theme, toggleTheme } = useApp();
  const [imgError, setImgError] = useState(false);
  const [progress, setProgress] = useState<50 | 100>(50);

  useEffect(() => {
    const t1 = window.setTimeout(() => setProgress(100), 350);
    const t2 = window.setTimeout(() => {
      if (isAuthenticated) {
        replaceScreen('chats-home');
      } else if (hasSeenOnboarding) {
        replaceScreen('login');
      } else {
        replaceScreen('onboarding');
      }
    }, 1500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [hasSeenOnboarding, isAuthenticated, replaceScreen]);

  const handleContinue = () => {
    if (isAuthenticated) {
      replaceScreen('chats-home');
    } else if (hasSeenOnboarding) {
      replaceScreen('login');
    } else {
      replaceScreen('onboarding');
    }
  };

  const progressWidthClass = progress === 100 ? 'w-progress-full' : 'w-progress-half';

  const renderBrandBlock = (isDarkPanel: boolean) => (
    <div className="flex-1 flex flex-col items-center justify-center text-center gap-md">
      {!imgError ? (
        <img
          src={SPLASH_LOGO_URL}
          alt="Whatscraft logo"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-24 h-24 object-contain rounded-card"
        />
      ) : (
        <div className="w-24 h-24 rounded-card bg-primary-dark text-light-surface flex items-center justify-center shadow-surface">
          <MessageCircle className="w-icon-xl h-icon-xl" aria-hidden="true" />
        </div>
      )}

      <div className="flex flex-col items-center gap-xs">
        <h1
          className={`font-heading text-heading tracking-tight ${
            isDarkPanel ? 'text-dark-on-surface' : 'text-light-on-surface'
          }`}
        >
          Whatscraft
        </h1>
        <p
          className={`text-body ${
            isDarkPanel ? 'text-dark-on-surface-variant' : 'text-light-on-surface-variant'
          }`}
        >
          Chat. Share. Create.
        </p>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-dvh-screen w-full overflow-y-auto bg-light-surface dark:bg-dark-background">
      {/* Discreet top-right theme & continue controls */}
      <div className="absolute splash-controls-pos z-20 flex items-center gap-sm">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="inline-flex items-center justify-center w-tap h-tap min-w-tap min-h-tap rounded-full bg-light-background dark:bg-dark-surface border border-light-divider dark:border-dark-divider text-light-on-surface dark:text-dark-on-surface hover:bg-light-chat-canvas dark:hover:bg-dark-incoming-bubble transition-colors cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="w-icon h-icon" aria-hidden="true" />
          ) : (
            <Moon className="w-icon h-icon" aria-hidden="true" />
          )}
        </button>
        <Button variant="primary" size="tap" onClick={handleContinue}>
          Continue
        </Button>
      </div>

      {/* Desktop / Tablet: Faithful Light & Dark Split Preview */}
      <main className="hidden md:grid md:grid-cols-2 min-h-dvh-screen w-full">
        <section
          aria-label="Splash screen light mode"
          className="flex flex-col items-center justify-between min-h-dvh-screen bg-light-surface px-md pt-16"
        >
          {renderBrandBlock(false)}
          <div className="pb-2xl flex items-center justify-center">
            <div
              className="w-24 h-1 rounded-full bg-light-divider overflow-hidden"
              role="progressbar"
              aria-label="Loading"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={`h-full rounded-full bg-primary transition-all duration-700 ${progressWidthClass}`}
              />
            </div>
          </div>
        </section>

        <section
          aria-label="Splash screen dark mode"
          className="flex flex-col items-center justify-between min-h-dvh-screen bg-dark-background px-md pt-16 border-l border-dark-divider"
        >
          {renderBrandBlock(true)}
          <div className="pb-2xl flex items-center justify-center">
            <div
              className="w-24 h-1 rounded-full bg-dark-divider overflow-hidden"
              role="progressbar"
              aria-label="Loading"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={`h-full rounded-full bg-primary transition-all duration-700 ${progressWidthClass}`}
              />
            </div>
          </div>
        </section>
      </main>

      {/* Mobile: Active Theme Splash */}
      <main
        className={`flex md:hidden flex-col items-center justify-between min-h-dvh-screen px-md pt-16 pb-safe-lg ${
          theme === 'dark' ? 'bg-dark-background' : 'bg-light-surface'
        }`}
      >
        {renderBrandBlock(theme === 'dark')}
        <div className="pb-2xl flex items-center justify-center">
          <div
            className={`w-24 h-1 rounded-full overflow-hidden ${
              theme === 'dark' ? 'bg-dark-divider' : 'bg-light-divider'
            }`}
            role="progressbar"
            aria-label="Loading"
          >
            <div
              className={`h-full rounded-full bg-primary transition-all duration-700 ${progressWidthClass}`}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

