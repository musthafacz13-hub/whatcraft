import React, { useRef, useState } from 'react';
import { Camera, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button, Input } from '../common/UI';

export const ProfileSetupScreen: React.FC = () => {
  const { profile, updateProfile, replaceScreen, requestPermission, showToast } = useApp();
  const [name, setName] = useState(profile.name || '');
  const [about, setAbout] = useState(profile.about || '');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(profile.avatarUrl);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAvatarUpload = () => {
    requestPermission('camera', () => {
      fileInputRef.current?.click();
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
        showToast('Profile photo updated');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFinish = () => {
    updateProfile({
      name: name.trim(),
      about: about.trim(),
      avatarUrl,
    });
    replaceScreen('chats-home');
  };

  return (
    <div className="min-h-dvh-screen overflow-y-auto flex flex-col justify-between bg-light-surface dark:bg-dark-background md:items-center md:justify-center md:p-xl">
      <div className="flex-1 md:flex-none flex flex-col justify-between w-full md:max-w-frame-md md:rounded-card md:border md:border-light-divider md:dark:border-dark-divider md:bg-light-surface md:dark:bg-dark-surface md:shadow-surface px-lg pt-safe pb-safe-lg">
        {/* Top Bar: Step Indicator & Skip Link */}
        <header className="flex items-center justify-between gap-md pt-md">
          <div className="flex items-center gap-sm" role="status" aria-label="Step 2 of 2">
            <div className="flex items-center gap-xs" aria-hidden="true">
              <span className="w-4 h-2 rounded-full bg-primary-dark" />
              <span className="w-4 h-2 rounded-full bg-primary-dark" />
            </div>
            <span className="text-caption-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Step 2 of 2
            </span>
          </div>

          <Button variant="ghost" size="tap" onClick={() => replaceScreen('chats-home')}>
            Skip
          </Button>
        </header>

        {/* Main Profile Form */}
        <main className="flex-1 flex flex-col gap-lg pt-lg pb-lg">
          <div className="flex flex-col gap-xs">
            <h1 className="font-heading text-heading text-light-on-surface dark:text-dark-on-surface">
              Set up your profile
            </h1>
            <p className="text-body text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Add your display name and an optional photo.
            </p>
          </div>

          {/* Large Circular Avatar Upload with Camera Badge */}
          <div className="flex justify-center py-md">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={handleAvatarUpload}
              aria-label="Upload profile photo"
              className="relative w-24 h-24 rounded-full bg-light-chat-canvas dark:bg-dark-incoming-bubble border border-light-divider dark:border-dark-divider text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-light-background dark:hover:bg-dark-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 cursor-pointer"
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Profile preview"
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <User className="w-icon-xl h-icon-xl" aria-hidden="true" />
              )}
              <span className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary-dark text-light-surface border-2 border-light-surface dark:border-dark-surface flex items-center justify-center shadow-surface">
                <Camera aria-hidden="true" className="w-icon-sm h-icon-sm" />
              </span>
            </button>
          </div>

          <Input
            id="profile-name"
            type="text"
            label="Name"
            labelRight={
              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {name.length}/25
              </span>
            }
            maxLength={25}
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Input
            id="profile-about"
            type="text"
            label="About"
            maxLength={139}
            placeholder="Add a short status"
            value={about}
            onChange={(e) => setAbout(e.target.value)}
          />
        </main>

        {/* Bottom Finish Button */}
        <footer className="pb-sm">
          <Button variant="primary" fullWidth onClick={handleFinish}>
            Finish
          </Button>
        </footer>
      </div>
    </div>
  );
};
