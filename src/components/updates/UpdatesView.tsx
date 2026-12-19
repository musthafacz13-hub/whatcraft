import React, { useEffect, useState } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  Plus,
  Search,
  Send,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusUpdate } from '../../types/whatscraft';
import { Avatar } from '../common/Avatar';
import { BottomNav } from '../common/BottomNav';
import { UpdatesListSkeleton } from '../common/SkeletonText';
import { AppBar, Button, ListRow, SearchInput, Sheet } from '../common/UI';

export const UpdatesView: React.FC<{ isDesktopPanel?: boolean }> = ({
  isDesktopPanel = false,
}) => {
  const {
    isLoading,
    updates,
    addMyStatus,
    markStatusViewed,
    channels,
    toggleFollowChannel,
    requestPermission,
    showToast,
  } = useApp();

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [viewedExpanded, setViewedExpanded] = useState(true);
  const [composerOpen, setComposerOpen] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [statusTone, setStatusTone] = useState<StatusUpdate['bgTone']>('primary');
  const [viewingStatus, setViewingStatus] = useState<StatusUpdate | null>(null);
  const [exploreChannelsOpen, setExploreChannelsOpen] = useState(false);

  useEffect(() => {
    if (!composerOpen && !viewingStatus) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (viewingStatus) setViewingStatus(null);
        if (composerOpen) setComposerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [composerOpen, viewingStatus]);

  const myStatuses = updates.filter((u) => u.isMine);
  const recentUpdates = updates.filter((u) => !u.isMine && !u.viewed);
  const viewedUpdates = updates.filter((u) => !u.isMine && u.viewed);

  const filteredChannels = channels.filter((ch) => {
    if (!query.trim()) return true;
    return (ch.title || 'Channel').toLowerCase().includes(query.toLowerCase());
  });

  const handleOpenCameraStatus = () => {
    requestPermission('camera', () => {
      setComposerOpen(true);
    });
  };

  const handlePostStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusText.trim()) return;
    addMyStatus(statusText, statusTone);
    setStatusText('');
    setComposerOpen(false);
  };

  const openViewer = (st: StatusUpdate) => {
    setViewingStatus(st);
    if (!st.viewed) {
      markStatusViewed(st.id);
    }
  };

  return (
    <div className="relative flex flex-col flex-1 min-h-0 h-full overflow-hidden bg-light-surface dark:bg-dark-surface">
      <AppBar
        title="Updates"
        headingVariant="heading"
        rightSlot={
          <Button
            variant="icon"
            aria-label="Search updates"
            onClick={() => setSearchOpen((v) => !v)}
          >
            <Search className="w-icon h-icon" aria-hidden="true" />
          </Button>
        }
        bottomSlot={
          searchOpen ? (
            <SearchInput
              autoFocus
              aria-label="Search updates and channels"
              placeholder="Search updates and channels"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          ) : undefined
        }
      />

      {/* Main Scrollable Content */}
      <main
        className={`flex-1 min-h-0 flex flex-col overflow-y-auto ${
          isDesktopPanel ? 'pb-md' : 'pb-tab-clear'
        }`}
      >
        {isLoading ? (
          <UpdatesListSkeleton count={4} />
        ) : (
          <>
            {/* Status Section */}
            <section
              aria-labelledby="status-heading"
              className="flex flex-col pt-md pb-sm border-b border-light-divider dark:border-dark-divider"
            >
              <div className="px-md pb-xs">
                <h2
                  id="status-heading"
                  className="font-title text-title text-light-on-surface dark:text-dark-on-surface"
                >
                  Status
                </h2>
              </div>

              {/* My Status Row */}
              <div className="flex items-center justify-between gap-md px-md py-sm min-h-row-md">
                <button
                  type="button"
                  onClick={() =>
                    myStatuses.length > 0 ? openViewer(myStatuses[0]) : setComposerOpen(true)
                  }
                  className="flex flex-1 min-w-0 items-center gap-md text-left min-h-control rounded-card cursor-pointer"
                >
                  <div className="relative shrink-0">
                    <Avatar
                      type="user"
                      size="lg"
                      ring={myStatuses.length > 0 ? 'primary' : 'none'}
                      label="My status"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-primary-dark text-light-surface border-2 border-light-surface dark:border-dark-surface flex items-center justify-center"
                    >
                      <Plus className="w-icon-sm h-icon-sm" />
                    </span>
                  </div>
                  <div className="flex flex-col gap-xs min-w-0 flex-1">
                    <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                      My status
                    </span>
                    <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {myStatuses.length > 0
                        ? `${myStatuses[0].text || 'Status update'} · ${myStatuses[0].timeLabel}`
                        : 'Tap to add status update'}
                    </span>
                  </div>
                </button>

                <Button
                  variant="secondary"
                  size="tap"
                  aria-label="Add status"
                  onClick={() => setComposerOpen(true)}
                  className="w-tap h-tap px-0 text-primary-dark dark:text-primary shrink-0"
                >
                  <Plus className="w-icon h-icon" aria-hidden="true" />
                </Button>
              </div>

              {/* Recent Updates */}
              {recentUpdates.length > 0 && (
                <>
                  <div className="px-md pt-sm pb-xs">
                    <h3 className="text-caption-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Recent updates
                    </h3>
                  </div>

                  <ul className="flex flex-col">
                    {recentUpdates.map((st) => (
                      <li key={st.id}>
                        <ListRow
                          size="md"
                          onClick={() => openViewer(st)}
                          leading={
                            <Avatar type="user" size="md" ring="primary" label={st.ownerLabel} />
                          }
                          title={
                            <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                              {st.ownerLabel || 'Contact'}
                            </span>
                          }
                          subtitle={
                            <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                              {st.timeLabel || 'Just now'}
                            </span>
                          }
                        />
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {/* Viewed Updates */}
              {viewedUpdates.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => setViewedExpanded((v) => !v)}
                    className="flex items-center justify-between min-h-tap px-md py-xs text-left cursor-pointer"
                  >
                    <h3 className="text-caption-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Viewed updates
                    </h3>
                    <ChevronDown
                      className={`w-icon h-icon text-light-on-surface-variant dark:text-dark-on-surface-variant transition-transform ${
                        viewedExpanded ? 'rotate-0' : '-rotate-90'
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {viewedExpanded && (
                    <ul className="flex flex-col">
                      {viewedUpdates.map((st) => (
                        <li key={st.id}>
                          <ListRow
                            size="md"
                            onClick={() => openViewer(st)}
                            leading={
                              <Avatar type="user" size="md" ring="viewed" label={st.ownerLabel} />
                            }
                            title={
                              <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                                {st.ownerLabel || 'Contact'}
                              </span>
                            }
                            subtitle={
                              <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                                {st.timeLabel || 'Just now'}
                              </span>
                            }
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}

              {recentUpdates.length === 0 && viewedUpdates.length === 0 && (
                <p className="px-md pt-xs pb-xs text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No recent status updates from your contacts.
                </p>
              )}
            </section>

            {/* Channels Section */}
            <section aria-labelledby="channels-heading" className="flex flex-col pt-md pb-md">
              <div className="flex items-center justify-between px-md pb-xs">
                <h2
                  id="channels-heading"
                  className="font-title text-title text-light-on-surface dark:text-dark-on-surface"
                >
                  Channels
                </h2>
                <Button
                  variant="ghost"
                  size="tap"
                  onClick={() => setExploreChannelsOpen(true)}
                  className="text-primary-dark dark:text-primary"
                >
                  <span>Explore</span>
                  <ChevronRight className="w-icon-sm h-icon-sm" aria-hidden="true" />
                </Button>
              </div>

              {filteredChannels.length > 0 ? (
                <ul className="flex flex-col divide-y divide-light-divider dark:divide-dark-divider">
                  {filteredChannels.map((ch) => (
                    <li key={ch.id}>
                      <ListRow
                        size="lg"
                        onClick={() => showToast('Channel update opened')}
                        leading={<Avatar type="channel" size="lg" label={ch.title || 'Channel'} />}
                        title={
                          <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                            {ch.title || 'Channel'}
                          </span>
                        }
                        subtitle={
                          <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                            {ch.description || 'Channel updates'}
                          </span>
                        }
                        trailing={
                          <div className="flex flex-col items-end gap-sm shrink-0">
                            <span className="text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                              Today
                            </span>
                            {ch.hasUnread && (
                              <span className="w-2.5 h-2.5 rounded-full bg-primary" aria-hidden="true" />
                            )}
                          </div>
                        }
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-md py-md text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {query.trim()
                    ? 'No channels matched your search.'
                    : 'Stay updated on topics that matter to you. Followed channels appear here.'}
                </p>
              )}
            </section>
          </>
        )}
      </main>

      {/* Mobile Floating Camera Button & Bottom Tab Bar */}
      {!isDesktopPanel && (
        <>
          <button
            type="button"
            aria-label="New status camera"
            onClick={handleOpenCameraStatus}
            className="absolute fab-above-tab z-20 inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary-dark text-light-surface shadow-elevated hover:bg-primary transition-colors cursor-pointer"
          >
            <Camera className="w-icon h-icon" aria-hidden="true" />
          </button>
          <BottomNav active="updates" />
        </>
      )}

      {/* Status Composer Modal */}
      {composerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create status update"
          className={`fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto text-light-surface p-lg pt-safe pb-safe-lg ${
            statusTone === 'primary'
              ? 'bg-primary-dark'
              : statusTone === 'dark'
              ? 'bg-dark-surface'
              : 'bg-light-on-surface-variant'
          }`}
        >
          <header className="shrink-0 flex items-center justify-between pt-md">
            <button
              type="button"
              aria-label="Close status composer"
              onClick={() => setComposerOpen(false)}
              className="w-tap h-tap min-w-tap min-h-tap rounded-full inline-flex items-center justify-center hover:bg-dark-background/20 cursor-pointer"
            >
              <X className="w-icon h-icon" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-xs">
              {(['primary', 'dark', 'surface'] as const).map((tone) => (
                <button
                  key={tone}
                  type="button"
                  aria-label={`Select ${tone} tone`}
                  onClick={() => setStatusTone(tone)}
                  className="inline-flex items-center justify-center w-tap h-tap rounded-full cursor-pointer"
                >
                  <span
                    className={`w-8 h-8 rounded-full border-2 ${
                      statusTone === tone ? 'border-light-surface scale-110' : 'border-light-surface/40'
                    } ${
                      tone === 'primary'
                        ? 'bg-primary'
                        : tone === 'dark'
                        ? 'bg-dark-surface'
                        : 'bg-light-on-surface-variant'
                    }`}
                  />
                </button>
              ))}
            </div>
          </header>

          <form
            onSubmit={handlePostStatus}
            className="flex-1 flex flex-col justify-center gap-lg max-w-frame-md w-full mx-auto py-lg"
          >
            <textarea
              rows={4}
              autoFocus
              placeholder="Type a status update…"
              value={statusText}
              onChange={(e) => setStatusText(e.target.value)}
              className="w-full bg-transparent border-0 text-center font-heading text-heading text-light-surface placeholder:text-light-surface/60 focus:outline-none focus:ring-0 resize-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                aria-label="Post status"
                className="inline-flex items-center gap-sm min-h-control px-lg rounded-full bg-light-surface text-primary-dark text-body-medium shadow-elevated hover:bg-primary-soft cursor-pointer"
              >
                <Send className="w-icon-sm h-icon-sm" aria-hidden="true" />
                <span>Post status</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Status Story Viewer */}
      {viewingStatus && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Status update"
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-dark-background text-dark-on-surface p-lg pt-safe pb-safe-lg"
        >
          <div className="shrink-0 flex flex-col gap-sm pt-md">
            <div className="w-full h-1 rounded-full bg-dark-divider overflow-hidden">
              <div className="w-full h-full bg-primary" />
            </div>
            <div className="flex items-center justify-between gap-sm">
              <div className="flex items-center gap-sm min-w-0">
                <Avatar type="user" size="sm" label={viewingStatus.ownerLabel} />
                <div className="flex flex-col min-w-0">
                  <span className="text-body-medium text-dark-on-surface truncate">
                    {viewingStatus.ownerLabel}
                  </span>
                  <span className="text-caption text-dark-on-surface-variant">
                    {viewingStatus.timeLabel || 'Recent'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close status viewer"
                onClick={() => setViewingStatus(null)}
                className="w-tap h-tap min-w-tap min-h-tap shrink-0 rounded-full inline-flex items-center justify-center hover:bg-dark-incoming-bubble cursor-pointer"
              >
                <X className="w-icon h-icon" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center px-md py-lg text-center">
            <div className="w-full max-w-frame-sm rounded-card bg-dark-surface border border-dark-divider flex flex-col items-center justify-center gap-md p-lg">
              <p className="font-heading text-heading text-dark-on-surface break-words">
                {viewingStatus.text || 'Status update'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Explore Channels Sheet */}
      <Sheet
        open={exploreChannelsOpen}
        onClose={() => setExploreChannelsOpen(false)}
        title="Explore channels"
        ariaLabel="Explore channels"
      >
        {channels.length > 0 ? (
          <div className="divide-y divide-light-divider dark:divide-dark-divider">
            {channels.map((ch, idx) => (
              <div
                key={ch.id}
                className="flex items-center justify-between gap-md py-sm min-h-row-md"
              >
                <div className="flex items-center gap-md min-w-0">
                  <Avatar type="channel" size="md" label={ch.title || `Channel ${idx + 1}`} />
                  <span className="text-body-medium text-light-on-surface dark:text-dark-on-surface truncate">
                    {ch.title || `Channel ${idx + 1}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFollowChannel(ch.id)}
                  className={`min-h-tap px-md rounded-full text-caption-medium inline-flex items-center gap-xs shrink-0 cursor-pointer ${
                    ch.following
                      ? 'bg-primary-soft dark:bg-primary/20 text-primary-dark dark:text-primary'
                      : 'bg-primary-dark text-light-surface hover:bg-primary'
                  }`}
                >
                  {ch.following && <Check className="w-icon-sm h-icon-sm" aria-hidden="true" />}
                  <span>{ch.following ? 'Following' : 'Follow'}</span>
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-lg text-center text-body text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No public channels available yet.
          </p>
        )}
      </Sheet>
    </div>
  );
};

