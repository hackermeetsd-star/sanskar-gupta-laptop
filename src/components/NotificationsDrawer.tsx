import React, { useEffect } from 'react';
import { X, Bell, CheckCheck, Trash2, Calendar, Bookmark, Info } from 'lucide-react';
import { CitizenNotification } from '../types';

interface NotificationsDrawerProps {
  isOpen: boolean;
  notifications: CitizenNotification[];
  unreadCount: number;
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDelete: (id: string) => void;
  onNavigateTab: (tab: string) => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  isOpen,
  notifications,
  unreadCount,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onDelete,
  onNavigateTab,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Citizen Notifications Center"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md h-full bg-[#0C0C0C] border-l border-[#D4AF37]/35 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="bg-[#111111] border-b border-[#D4AF37]/25 px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center">
              <Bell className="w-4 h-4 text-[#F5D76E]" />
            </div>
            <div>
              <h2 className="text-base font-black text-white">Notifications</h2>
              <p className="text-[11px] text-[#B8B8B8]">
                {unreadCount > 0 ? `${unreadCount} unread update${unreadCount === 1 ? '' : 's'}` : 'All caught up'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="px-2.5 py-1.5 rounded-lg bg-[#1A1A1A] hover:bg-[#D4AF37] text-[#F5D76E] hover:text-[#080808] border border-[#D4AF37]/30 text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="p-2 rounded-xl bg-[#1A1A1A] hover:bg-[#252525] text-[#B8B8B8] hover:text-white border border-[#2C2C2C] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="text-center py-16 px-4">
              <Bell className="w-10 h-10 text-[#D4AF37]/40 mx-auto mb-3" />
              <p className="text-sm font-bold text-white">No notifications yet</p>
              <p className="text-xs text-[#888] mt-1">
                Appointment confirmations, scheme saves, and tracker updates appear here automatically.
              </p>
            </div>
          ) : (
            notifications.map(item => {
              const Icon =
                item.type === 'appointment'
                  ? Calendar
                  : item.type === 'scheme'
                  ? Bookmark
                  : Info;

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    if (!item.is_read) onMarkRead(item.id);
                    if (item.related_tab) {
                      onNavigateTab(item.related_tab);
                      onClose();
                    }
                  }}
                  className={`rounded-2xl p-4 border transition-all cursor-pointer ${
                    item.is_read
                      ? 'bg-[#121212] border-[#242424] hover:border-[#D4AF37]/35'
                      : 'bg-[#191408] border-[#D4AF37]/50 hover:border-[#F5D76E]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#080808] border border-[#D4AF37]/35 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4 text-[#F5D76E]" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-xs font-extrabold text-white truncate">{item.title}</h3>
                          {!item.is_read && (
                            <span className="w-2 h-2 rounded-full bg-[#F5D76E] shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-[#CCCCCC] mt-1 leading-relaxed">{item.message}</p>
                        <p className="text-[10px] text-[#777] mt-1.5">
                          {new Date(item.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation();
                        onDelete(item.id);
                      }}
                      title="Delete notification"
                      className="p-1.5 rounded-lg text-[#777] hover:text-rose-400 hover:bg-[#1E1E1E] transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
