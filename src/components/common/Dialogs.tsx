import React from 'react';
import { Bell, Camera, Check, Mic, ShieldAlert, Users, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PermissionType } from '../../types/whatscraft';
import { Button, Dialog } from './UI';

const PERMISSION_META: Record<
  PermissionType,
  { title: string; description: string; icon: React.ComponentType<{ className?: string }> }
> = {
  camera: {
    title: 'Allow camera access',
    description:
      'Whatscraft uses your camera to capture photos and video for chats, status updates, and video calls.',
    icon: Camera,
  },
  microphone: {
    title: 'Allow microphone access',
    description:
      'Whatscraft uses your microphone to record voice messages and place audio or video calls.',
    icon: Mic,
  },
  contacts: {
    title: 'Allow contacts access',
    description:
      'Whatscraft accesses your address book to help you start chats and calls with people you know.',
    icon: Users,
  },
  notifications: {
    title: 'Allow notifications',
    description:
      'Receive alerts for incoming messages, group mentions, and calls even when the app is minimized.',
    icon: Bell,
  },
};

export const GlobalOverlays: React.FC = () => {
  const {
    activeDialog,
    closeDialog,
    pendingPermission,
    resolvePermission,
    toast,
  } = useApp();

  const permMeta = pendingPermission ? PERMISSION_META[pendingPermission.type] : null;
  const PermIcon = permMeta?.icon;

  return (
    <>
      {/* Confirmation / Action Dialog */}
      <Dialog
        open={Boolean(activeDialog)}
        onClose={closeDialog}
        title={activeDialog?.title}
      >
        {activeDialog && (
          <>
            <p className="text-body text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {activeDialog.description}
            </p>

            <div className="flex flex-wrap items-center justify-end gap-sm pt-xs">
              <Button variant="ghost" size="tap" onClick={closeDialog}>
                {activeDialog.cancelLabel || 'Cancel'}
              </Button>
              <Button
                variant={activeDialog.destructive ? 'destructive' : 'primary'}
                size="tap"
                onClick={() => {
                  activeDialog.onConfirm();
                  closeDialog();
                }}
              >
                {activeDialog.confirmLabel}
              </Button>
            </div>
          </>
        )}
      </Dialog>

      {/* System Permission Prompt */}
      <Dialog
        open={Boolean(pendingPermission)}
        onClose={() => resolvePermission(false)}
        ariaLabel={permMeta?.title}
      >
        {pendingPermission && permMeta && PermIcon && (
          <div className="flex flex-col items-center text-center gap-md">
            <div className="w-14 h-14 rounded-full bg-primary-soft dark:bg-primary/20 text-primary-dark dark:text-primary flex items-center justify-center">
              <PermIcon className="w-icon h-icon" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-xs">
              <h2 className="font-title text-title text-light-on-surface dark:text-dark-on-surface">
                {permMeta.title}
              </h2>
              <p className="text-body text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {permMeta.description}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-sm w-full pt-xs">
              <Button variant="outline" size="tap" onClick={() => resolvePermission(false)}>
                Not now
              </Button>
              <Button variant="primary" size="tap" onClick={() => resolvePermission(true)}>
                <Check className="w-icon-sm h-icon-sm" aria-hidden="true" />
                <span>Allow</span>
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed toast-above-tab left-1/2 -translate-x-1/2 z-50 pointer-events-none px-md py-sm rounded-full bg-light-on-surface dark:bg-dark-incoming-bubble text-light-surface dark:text-dark-on-surface shadow-elevated border border-transparent dark:border-dark-divider flex items-center gap-sm max-w-toast"
        >
          <span className="text-body-medium truncate">{toast}</span>
        </div>
      )}
    </>
  );
};

export const ConnectionErrorBanner: React.FC<{
  onRetry: () => void;
  onDismiss?: () => void;
}> = ({ onRetry, onDismiss }) => (
  <div
    role="alert"
    className="shrink-0 flex flex-wrap items-center justify-between gap-sm px-md py-sm bg-error/10 border-b border-error/25 text-light-on-surface dark:text-dark-on-surface"
  >
    <div className="flex items-center gap-sm min-w-0 flex-1">
      <ShieldAlert className="w-icon h-icon text-error shrink-0" aria-hidden="true" />
      <span className="text-caption-medium">
        Unable to sync messages. Check your connection.
      </span>
    </div>
    <div className="flex items-center gap-xs shrink-0">
      <Button variant="destructive" size="tap" onClick={onRetry}>
        Retry
      </Button>
      {onDismiss && (
        <Button variant="icon" aria-label="Dismiss error" onClick={onDismiss}>
          <X className="w-icon h-icon" aria-hidden="true" />
        </Button>
      )}
    </div>
  </div>
);

export const EmptyStateCard: React.FC<{
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon: Icon, title, description, actionLabel, onAction }) => (
  <div className="flex-1 flex flex-col items-center justify-center text-center px-lg py-2xl gap-md">
    <div className="w-16 h-16 rounded-full bg-light-background dark:bg-dark-incoming-bubble border border-light-divider dark:border-dark-divider text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center shrink-0">
      <Icon className="w-icon h-icon" aria-hidden="true" />
    </div>
    <div className="flex flex-col gap-xs max-w-frame-xs w-full">
      <h3 className="font-title text-title text-light-on-surface dark:text-dark-on-surface">
        {title}
      </h3>
      <p className="text-body text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {description}
      </p>
    </div>
    {actionLabel && onAction && (
      <Button variant="primary" size="tap" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </div>
);
