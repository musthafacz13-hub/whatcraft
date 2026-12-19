import React, { useCallback, useEffect, useState } from 'react';
import {
  Camera,
  Download,
  FileText,
  Image as ImageIcon,
  Send,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const MediaViewerModal: React.FC = () => {
  const { mediaPreview, setMediaPreview, sendMessage, conversations, showToast } = useApp();
  const [caption, setCaption] = useState('');
  const [zoomed, setZoomed] = useState(false);

  const close = useCallback(() => {
    setCaption('');
    setZoomed(false);
    setMediaPreview(null);
  }, [setMediaPreview]);

  useEffect(() => {
    if (!mediaPreview) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mediaPreview, close]);

  if (!mediaPreview) return null;

  const handleSendMedia = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = mediaPreview.conversationId || conversations[0]?.id;
    if (targetId) {
      sendMessage(targetId, {
        text: caption.trim() || undefined,
        attachment: {
          type: mediaPreview.attachmentType === 'document' ? 'document' : 'image',
          label: mediaPreview.title,
          previewUrl: mediaPreview.previewUrl,
        },
      });
      showToast('Media sent');
    } else {
      showToast('Select a conversation first');
    }
    close();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mediaPreview.title}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-dark-background text-dark-on-surface"
    >
      {/* Top Bar */}
      <header className="shrink-0 flex items-center justify-between px-md pt-safe bg-dark-surface border-b border-dark-divider">
        <div className="flex items-center justify-between w-full min-h-row py-xs gap-sm">
          <div className="flex items-center gap-sm min-w-0">
            <button
              type="button"
              aria-label="Close media viewer"
              onClick={close}
              className="inline-flex items-center justify-center w-tap h-tap min-w-tap min-h-tap rounded-full text-dark-on-surface hover:bg-dark-incoming-bubble cursor-pointer -ml-sm shrink-0"
            >
              <X className="w-icon h-icon" aria-hidden="true" />
            </button>
            <div className="flex flex-col min-w-0">
              <span className="text-body-medium truncate">{mediaPreview.title}</span>
              {mediaPreview.subtitle && (
                <span className="text-caption text-dark-on-surface-variant truncate">
                  {mediaPreview.subtitle}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-xs shrink-0">
            {mediaPreview.attachmentType !== 'document' && (
              <button
                type="button"
                aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
                onClick={() => setZoomed((z) => !z)}
                className="inline-flex items-center justify-center w-tap h-tap min-w-tap min-h-tap rounded-full text-dark-on-surface hover:bg-dark-incoming-bubble cursor-pointer"
              >
                {zoomed ? (
                  <ZoomOut className="w-icon h-icon" aria-hidden="true" />
                ) : (
                  <ZoomIn className="w-icon h-icon" aria-hidden="true" />
                )}
              </button>
            )}
            {mediaPreview.mode === 'view' && (
              <button
                type="button"
                aria-label="Save media"
                onClick={() => showToast('Saved to device')}
                className="inline-flex items-center justify-center w-tap h-tap min-w-tap min-h-tap rounded-full text-dark-on-surface hover:bg-dark-incoming-bubble cursor-pointer"
              >
                <Download className="w-icon h-icon" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Media Canvas */}
      <main className="flex-1 min-h-0 flex items-center justify-center p-md sm:p-lg overflow-hidden">
        {mediaPreview.previewUrl ? (
          <img
            src={mediaPreview.previewUrl}
            alt={mediaPreview.title}
            className={`max-h-full max-w-full rounded-card object-contain transition-transform duration-200 ${
              zoomed ? 'scale-125' : 'scale-100'
            }`}
          />
        ) : (
          <div
            className={`w-full max-w-frame-md aspect-media rounded-card bg-dark-incoming-bubble border border-dark-divider flex flex-col items-center justify-center gap-md p-md text-center transition-transform duration-200 ${
              zoomed ? 'scale-110' : 'scale-100'
            }`}
          >
            {mediaPreview.attachmentType === 'document' ? (
              <FileText className="w-icon-hero h-icon-hero text-primary" aria-hidden="true" />
            ) : mediaPreview.attachmentType === 'camera' ? (
              <Camera className="w-icon-hero h-icon-hero text-primary" aria-hidden="true" />
            ) : (
              <ImageIcon className="w-icon-hero h-icon-hero text-dark-on-surface-variant" aria-hidden="true" />
            )}
            <span className="text-body-medium text-dark-on-surface break-words max-w-full">
              {mediaPreview.title}
            </span>
            {mediaPreview.subtitle && (
              <span className="text-caption text-dark-on-surface-variant break-words max-w-full">
                {mediaPreview.subtitle}
              </span>
            )}
          </div>
        )}
      </main>

      {/* Footer: Send Caption Bar */}
      {mediaPreview.mode === 'send' && (
        <footer className="shrink-0 px-md pt-md pb-safe bg-dark-surface border-t border-dark-divider">
          <form onSubmit={handleSendMedia} className="max-w-frame-lg mx-auto flex items-center gap-sm">
            <div className="flex-1 flex items-center min-h-tap px-md rounded-full bg-dark-background border border-dark-divider focus-within:border-primary">
              <input
                type="text"
                placeholder="Add a caption…"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full bg-transparent border-0 p-0 text-body text-dark-on-surface placeholder:text-dark-on-surface-variant focus:outline-none focus:ring-0"
              />
            </div>
            <button
              type="submit"
              aria-label="Send media"
              className="inline-flex items-center justify-center w-tap h-tap min-w-tap min-h-tap rounded-full bg-primary-dark text-light-surface hover:bg-primary cursor-pointer shrink-0"
            >
              <Send className="w-icon h-icon" aria-hidden="true" />
            </button>
          </form>
        </footer>
      )}
    </div>
  );
};

