import React, { useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Copy,
  Link2,
  Mic,
  MicOff,
  Phone,
  PhoneCall,
  PhoneOff,
  Search,
  Video,
  VideoOff,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../common/Avatar';
import { BottomNav } from '../common/BottomNav';
import { SkeletonBar } from '../common/SkeletonText';
import { AppBar, Button, Dialog, ListRow, SearchInput, Sheet } from '../common/UI';

export const CallsView: React.FC<{ isDesktopPanel?: boolean }> = ({
  isDesktopPanel = false,
}) => {
  const { calls, contacts, getContactById, startCall, showToast } = useApp();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [newCallSheetOpen, setNewCallSheetOpen] = useState(false);
  const [callLinkOpen, setCallLinkOpen] = useState(false);

  const generatedLink = 'https://whatscraft.app/call/room-8492';

  const filteredCalls = calls.filter((call) => {
    if (!query.trim()) return true;
    const c = getContactById(call.contactId);
    return (c?.displayName || c?.roleLabel || '').toLowerCase().includes(query.toLowerCase());
  });

  return (
    <div
      className={`relative flex flex-col bg-light-surface dark:bg-dark-surface ${
        isDesktopPanel ? 'h-full' : 'min-h-dvh-screen'
      }`}
    >
      <AppBar
        title="Calls"
        headingVariant="heading"
        rightSlot={
          <Button
            variant="icon"
            aria-label="Search calls"
            onClick={() => setSearchOpen((v) => !v)}
          >
            <Search className="w-icon h-icon" aria-hidden="true" />
          </Button>
        }
        bottomSlot={
          searchOpen ? (
            <SearchInput
              autoFocus
              aria-label="Search call history"
              placeholder="Search call history"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          ) : undefined
        }
      />

      {/* Main Scrollable Content */}
      <main
        className={`flex-1 flex flex-col overflow-y-auto ${
          isDesktopPanel ? 'pb-md' : 'pb-tab-clear'
        }`}
      >
        {/* Create Call Link Row */}
        <section className="border-b border-light-divider dark:border-dark-divider">
          <ListRow
            size="lg"
            onClick={() => setCallLinkOpen(true)}
            leading={
              <div className="w-12 h-12 rounded-full bg-primary-dark text-light-surface flex items-center justify-center shrink-0">
                <Link2 className="w-icon h-icon" aria-hidden="true" />
              </div>
            }
            title={
              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                Create call link
              </span>
            }
            subtitle={<SkeletonBar widthClass="w-36" heightClass="h-2.5" tone="medium" />}
          />
        </section>

        {/* Recent Call History */}
        <section aria-labelledby="recent-calls-heading" className="flex flex-col pt-md">
          <div className="px-md pb-xs">
            <h2
              id="recent-calls-heading"
              className="text-caption-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >
              Recent
            </h2>
          </div>

          <ul className="flex flex-col divide-y divide-light-divider dark:divide-dark-divider">
            {filteredCalls.map((call) => {
              const contact = getContactById(call.contactId);
              const isMissed = call.direction === 'missed';
              const isOutgoing = call.direction === 'outgoing';

              return (
                <li
                  key={call.id}
                  className="flex items-center justify-between gap-sm px-md py-sm min-h-row-lg"
                >
                  <div className="flex items-center gap-md min-w-0 flex-1">
                    <Avatar
                      type="user"
                      size="lg"
                      label={contact?.displayName || contact?.roleLabel}
                    />
                    <div className="flex flex-col gap-xs min-w-0 flex-1">
                      {contact?.displayName ? (
                        <span
                          className={`text-body-medium truncate ${
                            isMissed
                              ? 'text-error'
                              : 'text-light-on-surface dark:text-dark-on-surface'
                          }`}
                        >
                          {contact.displayName}
                        </span>
                      ) : (
                        <SkeletonBar
                          widthClass={call.skeletonWidths.name}
                          heightClass="h-3.5"
                          tone={isMissed ? 'error' : 'strong'}
                        />
                      )}

                      <div className="flex items-center gap-xs">
                        {isOutgoing ? (
                          <ArrowUpRight
                            className="w-icon-sm h-icon-sm text-primary shrink-0"
                            aria-label="Outgoing call"
                          />
                        ) : (
                          <ArrowDownLeft
                            className={`w-icon-sm h-icon-sm shrink-0 ${
                              isMissed ? 'text-error' : 'text-primary'
                            }`}
                            aria-label={isMissed ? 'Missed call' : 'Incoming call'}
                          />
                        )}
                        {call.timeLabel ? (
                          <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            {call.timeLabel}
                          </span>
                        ) : (
                          <SkeletonBar
                            widthClass={call.skeletonWidths.time}
                            heightClass="h-2.5"
                            tone="medium"
                          />
                        )}
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="icon"
                    aria-label={call.callType === 'video' ? 'Video call back' : 'Call back'}
                    onClick={() => startCall(call.contactId, call.callType)}
                    className="text-primary-dark dark:text-primary hover:bg-primary-soft dark:hover:bg-primary/20"
                  >
                    {call.callType === 'video' ? (
                      <Video className="w-icon h-icon" aria-hidden="true" />
                    ) : (
                      <Phone className="w-icon h-icon" aria-hidden="true" />
                    )}
                  </Button>
                </li>
              );
            })}
          </ul>
        </section>
      </main>

      {/* Mobile Floating "New call" Button & Bottom Tab Bar */}
      {!isDesktopPanel && (
        <>
          <button
            type="button"
            aria-label="New call"
            onClick={() => setNewCallSheetOpen(true)}
            className="fixed fab-above-tab z-20 inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary-dark text-light-surface shadow-elevated hover:bg-primary transition-colors cursor-pointer"
          >
            <PhoneCall className="w-icon h-icon" aria-hidden="true" />
          </button>
          <BottomNav active="calls" />
        </>
      )}

      {/* New Call Contact Picker Sheet */}
      <Sheet
        open={newCallSheetOpen}
        onClose={() => setNewCallSheetOpen(false)}
        title="New call"
        ariaLabel="Start new call"
      >
        <div className="divide-y divide-light-divider dark:divide-dark-divider">
          {contacts.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between gap-sm py-sm min-h-row"
            >
              <div className="flex items-center gap-md min-w-0">
                <Avatar type="user" size="md" label={c.displayName || c.roleLabel} />
                {c.displayName ? (
                  <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                    {c.displayName}
                  </span>
                ) : (
                  <SkeletonBar widthClass={c.skeletonWidths.name} heightClass="h-3.5" />
                )}
              </div>
              <div className="flex items-center gap-xs shrink-0">
                <Button
                  variant="icon"
                  aria-label="Audio call"
                  onClick={() => {
                    setNewCallSheetOpen(false);
                    startCall(c.id, 'audio');
                  }}
                  className="text-primary-dark dark:text-primary hover:bg-primary-soft dark:hover:bg-primary/20"
                >
                  <Phone className="w-icon h-icon" aria-hidden="true" />
                </Button>
                <Button
                  variant="icon"
                  aria-label="Video call"
                  onClick={() => {
                    setNewCallSheetOpen(false);
                    startCall(c.id, 'video');
                  }}
                  className="text-primary-dark dark:text-primary hover:bg-primary-soft dark:hover:bg-primary/20"
                >
                  <Video className="w-icon h-icon" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Sheet>

      {/* Create Call Link Modal */}
      <Dialog
        open={callLinkOpen}
        onClose={() => setCallLinkOpen(false)}
        title="Call link ready"
        ariaLabel="Call link"
      >
        <div className="p-md rounded-card bg-light-background dark:bg-dark-background border border-light-divider dark:border-dark-divider text-caption text-light-on-surface dark:text-dark-on-surface break-all">
          {generatedLink}
        </div>
        <div className="grid grid-cols-2 gap-sm">
          <Button
            variant="outline"
            size="tap"
            onClick={() => {
              navigator.clipboard?.writeText(generatedLink).catch(() => {});
              showToast('Call link copied');
              setCallLinkOpen(false);
            }}
          >
            <Copy className="w-icon-sm h-icon-sm" aria-hidden="true" />
            <span>Copy</span>
          </Button>
          <Button
            variant="primary"
            size="tap"
            onClick={() => {
              setCallLinkOpen(false);
              startCall(contacts[0]?.id || 'contact-1', 'audio');
            }}
          >
            Join call
          </Button>
        </div>
      </Dialog>
    </div>
  );
};

export const ActiveCallOverlay: React.FC = () => {
  const { activeCall, updateActiveCall, endCall, getContactById } = useApp();
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!activeCall || activeCall.status !== 'connected') {
      setElapsed(0);
      return;
    }
    const t = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - activeCall.startedAt) / 1000));
    }, 1000);
    return () => window.clearInterval(t);
  }, [activeCall]);

  if (!activeCall) return null;

  const contact = getContactById(activeCall.contactId);
  const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const secs = String(elapsed % 60).padStart(2, '0');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Active call"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-dark-background text-dark-on-surface px-lg pt-safe pb-safe-lg"
    >
      {/* Caller Identity & Status */}
      <div className="flex flex-col items-center text-center gap-md pt-xl">
        <span className="text-caption-medium text-primary">
          {activeCall.callType === 'video' ? 'Whatscraft Video Call' : 'Whatscraft Voice Call'}
        </span>
        <Avatar
          type="user"
          size="xl"
          label={contact?.displayName || contact?.roleLabel || 'Caller'}
        />
        <div className="flex flex-col items-center gap-xs">
          {contact?.displayName ? (
            <h2 className="font-heading text-heading text-dark-on-surface">
              {contact.displayName}
            </h2>
          ) : (
            <div className="py-xs">
              <SkeletonBar widthClass="w-36" heightClass="h-5" tone="strong" />
            </div>
          )}
          <span className="text-body text-dark-on-surface-variant tabular-nums">
            {activeCall.status === 'ringing' ? 'Ringing…' : `${mins}:${secs}`}
          </span>
        </div>
      </div>

      {/* Video Canvas Placeholder when Video is enabled */}
      {activeCall.videoEnabled && (
        <div className="mx-auto w-full max-w-sm aspect-media rounded-card bg-dark-surface border border-dark-divider flex items-center justify-center text-dark-on-surface-variant">
          <Video className="w-icon-xl h-icon-xl" aria-hidden="true" />
        </div>
      )}

      {/* Call Controls */}
      <div className="w-full max-w-sm mx-auto mb-md rounded-card bg-dark-surface border border-dark-divider p-md flex items-center justify-around">
        <button
          type="button"
          aria-label={activeCall.speaker ? 'Disable speaker' : 'Enable speaker'}
          onClick={() => updateActiveCall({ speaker: !activeCall.speaker })}
          className={`inline-flex items-center justify-center w-control h-control rounded-full transition-colors cursor-pointer ${
            activeCall.speaker
              ? 'bg-primary text-dark-background'
              : 'bg-dark-incoming-bubble text-dark-on-surface'
          }`}
        >
          <Volume2 className="w-icon h-icon" aria-hidden="true" />
        </button>

        <button
          type="button"
          aria-label={activeCall.videoEnabled ? 'Turn off video' : 'Turn on video'}
          onClick={() => updateActiveCall({ videoEnabled: !activeCall.videoEnabled })}
          className={`inline-flex items-center justify-center w-control h-control rounded-full transition-colors cursor-pointer ${
            activeCall.videoEnabled
              ? 'bg-primary text-dark-background'
              : 'bg-dark-incoming-bubble text-dark-on-surface'
          }`}
        >
          {activeCall.videoEnabled ? (
            <Video className="w-icon h-icon" aria-hidden="true" />
          ) : (
            <VideoOff className="w-icon h-icon" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          aria-label={activeCall.muted ? 'Unmute microphone' : 'Mute microphone'}
          onClick={() => updateActiveCall({ muted: !activeCall.muted })}
          className={`inline-flex items-center justify-center w-control h-control rounded-full transition-colors cursor-pointer ${
            activeCall.muted
              ? 'bg-light-surface text-light-on-surface'
              : 'bg-dark-incoming-bubble text-dark-on-surface'
          }`}
        >
          {activeCall.muted ? (
            <MicOff className="w-icon h-icon" aria-hidden="true" />
          ) : (
            <Mic className="w-icon h-icon" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          aria-label="End call"
          onClick={endCall}
          className="inline-flex items-center justify-center w-14 h-control rounded-full bg-error text-light-surface hover:bg-error/90 transition-colors cursor-pointer"
        >
          <PhoneOff className="w-icon h-icon" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
