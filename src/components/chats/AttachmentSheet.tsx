import React, { useRef, useState } from 'react';
import { Camera, FileText, Headphones, Image, MapPin, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ListRow, Sheet } from '../common/UI';

export const AttachmentSheet: React.FC = () => {
  const {
    attachmentSheetOpen,
    setAttachmentSheetOpen,
    activeConversationId,
    conversations,
    contacts,
    sendMessage,
    setMediaPreview,
    requestPermission,
    showToast,
  } = useApp();

  const [contactPickerOpen, setContactPickerOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingKind, setPendingKind] = useState<'document' | 'gallery' | 'audio'>('gallery');

  const targetConvId = activeConversationId || conversations[0]?.id;

  const closeAll = () => {
    setContactPickerOpen(false);
    setAttachmentSheetOpen(false);
  };

  const handleFilePick = (kind: 'document' | 'gallery' | 'audio') => {
    setPendingKind(kind);
    window.setTimeout(() => fileInputRef.current?.click(), 0);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !targetConvId) return;

    if (pendingKind === 'gallery') {
      const reader = new FileReader();
      reader.onload = () => {
        closeAll();
        setMediaPreview({
          mode: 'send',
          attachmentType: 'image',
          title: file.name,
          previewUrl: typeof reader.result === 'string' ? reader.result : undefined,
          conversationId: targetConvId,
        });
      };
      reader.readAsDataURL(file);
    } else if (pendingKind === 'document') {
      const sizeKb = Math.max(1, Math.round(file.size / 1024));
      sendMessage(targetConvId, {
        attachment: {
          type: 'document',
          label: file.name,
          meta: `${sizeKb} KB`,
        },
      });
      closeAll();
      showToast('Document sent');
    } else {
      sendMessage(targetConvId, {
        attachment: {
          type: 'audio',
          label: file.name,
          durationSeconds: 24,
        },
      });
      closeAll();
      showToast('Audio sent');
    }
    e.target.value = '';
  };

  const handleTileAction = (
    id: 'document' | 'camera' | 'gallery' | 'audio' | 'location' | 'contact'
  ) => {
    if (!targetConvId) return;

    if (id === 'document') {
      handleFilePick('document');
    } else if (id === 'gallery') {
      handleFilePick('gallery');
    } else if (id === 'audio') {
      handleFilePick('audio');
    } else if (id === 'camera') {
      requestPermission('camera', () => {
        closeAll();
        setMediaPreview({
          mode: 'send',
          attachmentType: 'camera',
          title: 'Camera photo',
          subtitle: 'Add a caption and send',
          conversationId: targetConvId,
        });
      });
    } else if (id === 'location') {
      sendMessage(targetConvId, {
        attachment: {
          type: 'location',
          label: 'Current location',
          meta: 'Shared pin',
        },
      });
      closeAll();
      showToast('Location shared');
    } else if (id === 'contact') {
      setContactPickerOpen(true);
    }
  };

  const tiles: {
    id: 'document' | 'camera' | 'gallery' | 'audio' | 'location' | 'contact';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'document', label: 'Document', icon: FileText },
    { id: 'camera', label: 'Camera', icon: Camera },
    { id: 'gallery', label: 'Gallery', icon: Image },
    { id: 'audio', label: 'Audio', icon: Headphones },
    { id: 'location', label: 'Location', icon: MapPin },
    { id: 'contact', label: 'Contact', icon: User },
  ];

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept={
          pendingKind === 'gallery'
            ? 'image/*'
            : pendingKind === 'audio'
            ? 'audio/*'
            : '*/*'
        }
        className="hidden"
        onChange={handleFileChange}
      />

      <Sheet
        open={attachmentSheetOpen}
        onClose={closeAll}
        title={contactPickerOpen ? 'Share contact' : undefined}
        ariaLabel="Share attachment"
        compact={contactPickerOpen}
        responsiveCenter={false}
      >
        {!contactPickerOpen ? (
          <div className="grid grid-cols-3 gap-md py-md">
            {tiles.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleTileAction(t.id)}
                  className="flex flex-col items-center justify-center gap-sm min-h-tap py-xs rounded-card hover:bg-light-background dark:hover:bg-dark-incoming-bubble transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                >
                  <span className="w-14 h-14 rounded-full bg-primary-soft dark:bg-primary/20 text-primary-dark dark:text-primary flex items-center justify-center">
                    <Icon className="w-icon h-icon" aria-hidden="true" />
                  </span>
                  <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface">
                    {t.label}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="divide-y divide-light-divider dark:divide-dark-divider">
            {contacts.length > 0 ? (
              contacts.map((c) => (
                <ListRow
                  key={c.id}
                  size="sm"
                  onClick={() => {
                    if (targetConvId) {
                      sendMessage(targetConvId, {
                        attachment: {
                          type: 'contact',
                          label: c.displayName || c.roleLabel,
                        },
                      });
                    }
                    closeAll();
                    showToast('Contact shared');
                  }}
                  leading={
                    <div className="w-10 h-10 rounded-full bg-light-chat-canvas dark:bg-dark-incoming-bubble flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                      <User className="w-icon h-icon" aria-hidden="true" />
                    </div>
                  }
                  title={
                    <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                      {c.displayName || c.roleLabel}
                    </span>
                  }
                />
              ))
            ) : (
              <p className="py-lg text-center text-body text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No contacts saved yet. Add a contact from New chat to share it here.
              </p>
            )}
          </div>
        )}
      </Sheet>
    </>
  );
};
