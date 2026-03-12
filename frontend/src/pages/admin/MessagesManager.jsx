import { useState } from "react";
import { formatDistanceToNow, format } from "date-fns";
import toast from "react-hot-toast";
import {
  MessageSquare,
  Mail,
  MailOpen,
  Trash2,
  Search,
  CheckCheck,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  AlertCircle,
  Inbox,
  Clock,
  User,
  AtSign,
  Tag,
} from "lucide-react";
import { useMessages, useMessageStats } from "../../hooks/useApi";
import {
  useMarkMessageRead,
  useMarkMessageUnread,
  useDeleteMessage,
  useMarkAllMessagesRead,
  useBulkDeleteMessages,
  useBulkMarkMessagesRead,
} from "../../hooks/useMutations";

// ---------------------------------------------------------------------------
// Confirm Dialog
// ---------------------------------------------------------------------------
function ConfirmDialog({ open, title, message, onConfirm, onCancel, loading }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-slide-up">
        <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
          <Trash2 size={20} className="text-red-500" />
        </div>
        <h3 className="text-base font-bold text-gray-900 text-center mb-1">
          {title}
        </h3>
        <p className="text-sm text-gray-500 text-center mb-6">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={loading}
            className="btn btn-outline flex-1"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="btn btn-danger flex-1"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Trash2 size={14} />
            )}
            {loading ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Message Detail Modal
// ---------------------------------------------------------------------------
function MessageDetailModal({
  message,
  onClose,
  onMarkRead,
  onMarkUnread,
  onDelete,
}) {
  if (!message) return null;

  const timeAgo = message.created_at
    ? formatDistanceToNow(new Date(message.created_at), { addSuffix: true })
    : "";
  const fullDate = message.created_at
    ? format(new Date(message.created_at), "MMMM d, yyyy 'at' h:mm a")
    : "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-slide-up">
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-gray-200 flex-shrink-0">
          <div className="flex-1 min-w-0 pr-4">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h2 className="text-base font-bold text-gray-900 truncate">
                {message.subject || "No Subject"}
              </h2>
              {!message.is_read && (
                <span className="badge bg-indigo-100 text-indigo-700 text-[10px]">
                  New
                </span>
              )}
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-1.5 text-xs text-gray-600">
                <User size={12} className="text-gray-400" />
                <span className="font-medium">{message.name}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <AtSign size={12} className="text-gray-400" />
                <a
                  href={`mailto:${message.email}`}
                  className="hover:text-indigo-600 transition-colors"
                >
                  {message.email}
                </a>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <Clock size={12} />
                <span title={fullDate}>{timeAgo}</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all flex-shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="prose prose-sm max-w-none">
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap text-sm">
              {message.body}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50 flex-shrink-0 gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Clock size={11} />
            <span>{fullDate}</span>
            {message.ip_address && (
              <>
                <span className="mx-1">·</span>
                <span>IP: {message.ip_address}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <a
              href={`mailto:${message.email}?subject=Re: ${encodeURIComponent(message.subject || "Your message")}`}
              className="btn btn-outline btn-sm"
            >
              <Mail size={13} />
              Reply by Email
            </a>

            {message.is_read ? (
              <button
                onClick={() => {
                  onMarkUnread(message.id);
                  onClose();
                }}
                className="btn btn-ghost btn-sm border border-gray-200"
              >
                <EyeOff size={13} />
                Mark Unread
              </button>
            ) : (
              <button
                onClick={() => {
                  onMarkRead(message.id);
                  onClose();
                }}
                className="btn btn-ghost btn-sm border border-gray-200"
              >
                <Eye size={13} />
                Mark Read
              </button>
            )}

            <button
              onClick={() => {
                onDelete(message);
                onClose();
              }}
              className="btn btn-ghost btn-sm text-red-400 hover:text-red-600 hover:bg-red-50 border border-red-200"
            >
              <Trash2 size={13} />
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Message Row
// ---------------------------------------------------------------------------
function MessageRow({
  message,
  selected,
  onSelect,
  onClick,
  onMarkRead,
  onMarkUnread,
  onDelete,
}) {
  const timeAgo = message.created_at
    ? formatDistanceToNow(new Date(message.created_at), { addSuffix: true })
    : "";

  const isUnread = !message.is_read;

  return (
    <tr
      onClick={onClick}
      className={[
        "border-t border-gray-100 cursor-pointer transition-colors duration-150 group",
        isUnread ? "bg-indigo-50/40 hover:bg-indigo-50/70" : "hover:bg-gray-50",
        selected ? "bg-indigo-50" : "",
      ].join(" ")}
    >
      {/* Checkbox */}
      <td className="px-4 py-3 w-10" onClick={(e) => e.stopPropagation()}>
        <input
          type="checkbox"
          checked={selected}
          onChange={(e) => onSelect(message.id, e.target.checked)}
          className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500 cursor-pointer"
        />
      </td>

      {/* Read indicator */}
      <td className="px-2 py-3 w-6">
        {isUnread ? (
          <div className="w-2 h-2 rounded-full bg-indigo-500" title="Unread" />
        ) : (
          <div className="w-2 h-2 rounded-full bg-transparent" />
        )}
      </td>

      {/* Sender */}
      <td className="px-3 py-3 min-w-[160px]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {message.name?.[0]?.toUpperCase() ?? "?"}
          </div>
          <div className="min-w-0">
            <p
              className={`text-sm truncate ${isUnread ? "font-bold text-gray-900" : "font-medium text-gray-700"}`}
            >
              {message.name}
            </p>
            <p className="text-[11px] text-gray-400 truncate">
              {message.email}
            </p>
          </div>
        </div>
      </td>

      {/* Subject + preview */}
      <td className="px-3 py-3">
        <p
          className={`text-sm truncate ${isUnread ? "font-semibold text-gray-900" : "text-gray-700"}`}
        >
          {message.subject || (
            <span className="text-gray-400 italic font-normal">No subject</span>
          )}
        </p>
        <p className="text-xs text-gray-400 truncate max-w-xs mt-0.5">
          {message.body?.slice(0, 90)}
          {message.body?.length > 90 ? "…" : ""}
        </p>
      </td>

      {/* Date */}
      <td className="px-3 py-3 text-right">
        <p className="text-xs text-gray-500 whitespace-nowrap">{timeAgo}</p>
      </td>

      {/* Actions */}
      <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity justify-end">
          {isUnread ? (
            <button
              onClick={() => onMarkRead(message.id)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
              title="Mark as read"
            >
              <MailOpen size={13} />
            </button>
          ) : (
            <button
              onClick={() => onMarkUnread(message.id)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
              title="Mark as unread"
            >
              <Mail size={13} />
            </button>
          )}
          <button
            onClick={() => onDelete(message)}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
            title="Delete"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </td>
    </tr>
  );
}

// ---------------------------------------------------------------------------
// MessagesManager page
// ---------------------------------------------------------------------------
export default function MessagesManager() {
  const [activeTab, setActiveTab] = useState("all"); // all | unread | read
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  // Params
  const params = {
    page,
    per_page: 20,
    search: search || undefined,
    is_read:
      activeTab === "unread"
        ? "false"
        : activeTab === "read"
          ? "true"
          : undefined,
    sort_by: "created_at",
    sort_dir: "desc",
  };

  const { data, isLoading, isFetching, refetch } = useMessages(params);
  const { data: statsData } = useMessageStats();

  const markRead = useMarkMessageRead();
  const markUnread = useMarkMessageUnread();
  const deleteMessage = useDeleteMessage();
  const markAllRead = useMarkAllMessagesRead();
  const bulkDelete = useBulkDeleteMessages();
  const bulkMarkRead = useBulkMarkMessagesRead();

  const messages = data?.data ?? [];
  const meta = data?.meta ?? {};
  const stats = statsData?.data ?? {};

  const unreadCount = stats.unread ?? meta.unread_count ?? 0;
  const allCount = stats.total ?? 0;
  const readCount = stats.read ?? 0;

  // ---------------------------------------------------------------------------
  // Selection helpers
  // ---------------------------------------------------------------------------
  const allSelected =
    messages.length > 0 && selectedIds.length === messages.length;
  const someSelected = selectedIds.length > 0;

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedIds(messages.map((m) => m.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id, checked) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id]);
    } else {
      setSelectedIds((prev) => prev.filter((i) => i !== id));
    }
  };

  const clearSelection = () => setSelectedIds([]);

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------
  const handleMarkRead = (id) => {
    markRead.mutate(id, {
      onSuccess: () => toast.success("Marked as read."),
      onError: () => toast.error("Failed to update message."),
    });
  };

  const handleMarkUnread = (id) => {
    markUnread.mutate(id, {
      onSuccess: () => toast.success("Marked as unread."),
      onError: () => toast.error("Failed to update message."),
    });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMessage.mutateAsync(deleteTarget.id);
      toast.success("Message deleted.");
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete message.");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await markAllRead.mutateAsync();
      const count = res?.data?.data?.updated_count ?? 0;
      toast.success(
        count > 0
          ? `${count} message${count !== 1 ? "s" : ""} marked as read.`
          : "All messages are already read.",
      );
    } catch {
      toast.error("Failed to mark all as read.");
    }
  };

  const handleBulkRead = async () => {
    if (!selectedIds.length) return;
    try {
      await bulkMarkRead.mutateAsync(selectedIds);
      toast.success(`${selectedIds.length} message(s) marked as read.`);
      clearSelection();
    } catch {
      toast.error("Failed to update messages.");
    }
  };

  const handleBulkDelete = async () => {
    try {
      await bulkDelete.mutateAsync(selectedIds);
      toast.success(`${selectedIds.length} message(s) deleted.`);
      setConfirmBulkDelete(false);
      clearSelection();
    } catch {
      toast.error("Failed to delete messages.");
    }
  };

  const handleOpenMessage = (message) => {
    setSelectedMessage(message);
    if (!message.is_read) {
      markRead.mutate(message.id);
    }
  };

  // ---------------------------------------------------------------------------
  // Tabs
  // ---------------------------------------------------------------------------
  const tabs = [
    { key: "all", label: "All", count: allCount, icon: Inbox },
    {
      key: "unread",
      label: "Unread",
      count: unreadCount,
      icon: Mail,
      accent: unreadCount > 0,
    },
    { key: "read", label: "Read", count: readCount, icon: MailOpen },
  ];

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-6 animate-slide-up">
      {/* =====================================================================
          Header
      ===================================================================== */}
      <div className="page-header flex-wrap gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <MessageSquare size={22} className="text-blue-600" />
            Messages
            {unreadCount > 0 && (
              <span className="badge bg-red-100 text-red-600 text-xs font-bold">
                {unreadCount} new
              </span>
            )}
          </h1>
          <p className="page-subtitle">
            Contact form submissions from your public portfolio site
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="btn btn-outline btn-sm"
            title="Refresh"
          >
            <RefreshCw size={14} className={isFetching ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              disabled={markAllRead.isPending}
              className="btn btn-secondary btn-sm"
            >
              {markAllRead.isPending ? (
                <div className="w-3.5 h-3.5 border-2 border-gray-400/30 border-t-gray-600 rounded-full animate-spin" />
              ) : (
                <CheckCheck size={14} />
              )}
              Mark All Read
            </button>
          )}
        </div>
      </div>

      {/* =====================================================================
          Stats bar
      ===================================================================== */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          {
            label: "Total",
            value: stats.total ?? 0,
            icon: MessageSquare,
            color: "bg-blue-100 text-blue-600",
          },
          {
            label: "Unread",
            value: stats.unread ?? 0,
            icon: Mail,
            color:
              (stats.unread ?? 0) > 0
                ? "bg-red-100 text-red-600"
                : "bg-gray-100 text-gray-500",
          },
          {
            label: "Today",
            value: stats.today ?? 0,
            icon: Clock,
            color: "bg-amber-100 text-amber-600",
          },
          {
            label: "This Month",
            value: stats.this_month ?? 0,
            icon: Tag,
            color: "bg-indigo-100 text-indigo-600",
          },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4 flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}
            >
              <Icon size={16} />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* =====================================================================
          Main Content
      ===================================================================== */}
      <div className="card overflow-hidden">
        {/* Tab bar + Search */}
        <div className="flex items-center justify-between border-b border-gray-200 px-4 pt-1 gap-4 flex-wrap">
          <div className="flex gap-1 flex-shrink-0">
            {tabs.map(({ key, label, count, icon: Icon, accent }) => (
              <button
                key={key}
                onClick={() => {
                  setActiveTab(key);
                  setPage(1);
                  clearSelection();
                }}
                className={[
                  "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all whitespace-nowrap",
                  activeTab === key
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300",
                ].join(" ")}
              >
                <Icon size={14} />
                {label}
                <span
                  className={[
                    "px-1.5 py-0.5 rounded-full text-[10px] font-bold",
                    accent
                      ? "bg-red-100 text-red-600"
                      : activeTab === key
                        ? "bg-indigo-100 text-indigo-700"
                        : "bg-gray-100 text-gray-500",
                  ].join(" ")}
                >
                  {count}
                </span>
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative py-2">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search messages…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
                clearSelection();
              }}
              className="form-input pl-9 w-56"
            />
            {search && (
              <button
                onClick={() => {
                  setSearch("");
                  setPage(1);
                  clearSelection();
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Bulk action bar */}
        {someSelected && (
          <div className="flex items-center gap-3 px-4 py-2.5 bg-indigo-50 border-b border-indigo-100">
            <span className="text-xs font-semibold text-indigo-700">
              {selectedIds.length} selected
            </span>
            <div className="flex items-center gap-2 ml-2">
              <button
                onClick={handleBulkRead}
                disabled={bulkMarkRead.isPending}
                className="btn btn-sm bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-100"
              >
                {bulkMarkRead.isPending ? (
                  <div className="w-3.5 h-3.5 border-2 border-indigo-400/30 border-t-indigo-600 rounded-full animate-spin" />
                ) : (
                  <MailOpen size={13} />
                )}
                Mark Read
              </button>
              <button
                onClick={() => setConfirmBulkDelete(true)}
                className="btn btn-sm bg-white border border-red-200 text-red-600 hover:bg-red-50"
              >
                <Trash2 size={13} />
                Delete Selected
              </button>
            </div>
            <button
              onClick={clearSelection}
              className="ml-auto text-xs text-indigo-500 hover:text-indigo-700 flex items-center gap-1"
            >
              <X size={12} />
              Clear selection
            </button>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 w-10">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500 cursor-pointer"
                  />
                </th>
                <th className="px-2 py-3 w-6" />
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  From
                </th>
                <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Subject / Preview
                </th>
                <th className="px-3 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Received
                </th>
                <th className="px-3 py-3 w-20" />
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i} className="border-t border-gray-100">
                    <td className="px-4 py-3 w-10">
                      <div className="w-4 h-4 bg-gray-200 rounded animate-pulse" />
                    </td>
                    <td className="px-2 py-3 w-6">
                      <div className="w-2 h-2 bg-gray-200 rounded-full animate-pulse" />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse flex-shrink-0" />
                        <div className="space-y-1.5">
                          <div className="h-3.5 bg-gray-200 rounded animate-pulse w-28" />
                          <div className="h-3 bg-gray-100 rounded animate-pulse w-36" />
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="space-y-1.5">
                        <div className="h-3.5 bg-gray-200 rounded animate-pulse w-48" />
                        <div className="h-3 bg-gray-100 rounded animate-pulse w-64" />
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="h-3 bg-gray-100 rounded animate-pulse w-20 ml-auto" />
                    </td>
                    <td className="px-3 py-3" />
                  </tr>
                ))
              ) : messages.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state py-20">
                      <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center mb-4">
                        <MessageSquare size={28} className="text-blue-300" />
                      </div>
                      <p className="text-base font-semibold text-gray-700">
                        {search
                          ? "No messages match your search"
                          : activeTab === "unread"
                            ? "No unread messages"
                            : activeTab === "read"
                              ? "No read messages yet"
                              : "No messages yet"}
                      </p>
                      <p className="text-sm text-gray-400 mt-1">
                        {search
                          ? "Try adjusting your search terms."
                          : "Messages submitted via the contact form will appear here."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                messages.map((message) => (
                  <MessageRow
                    key={message.id}
                    message={message}
                    selected={selectedIds.includes(message.id)}
                    onSelect={handleSelectOne}
                    onClick={() => handleOpenMessage(message)}
                    onMarkRead={handleMarkRead}
                    onMarkUnread={handleMarkUnread}
                    onDelete={setDeleteTarget}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {meta.last_page > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 bg-gray-50">
            <p className="text-xs text-gray-500">
              Showing {meta.from}–{meta.to} of {meta.total} messages
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  clearSelection();
                }}
                disabled={page <= 1 || isFetching}
                className="btn btn-outline btn-sm"
              >
                <ChevronLeft size={13} />
                Prev
              </button>
              <span className="text-xs text-gray-600 font-medium px-2">
                {page} / {meta.last_page}
              </span>
              <button
                onClick={() => {
                  setPage((p) => Math.min(meta.last_page, p + 1));
                  clearSelection();
                }}
                disabled={page >= meta.last_page || isFetching}
                className="btn btn-outline btn-sm"
              >
                Next
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Message Detail Modal */}
      {selectedMessage && (
        <MessageDetailModal
          message={selectedMessage}
          onClose={() => setSelectedMessage(null)}
          onMarkRead={handleMarkRead}
          onMarkUnread={handleMarkUnread}
          onDelete={(msg) => {
            setSelectedMessage(null);
            setDeleteTarget(msg);
          }}
        />
      )}

      {/* Single Delete Confirm */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Message"
        message={`Are you sure you want to delete the message from "${deleteTarget?.name}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleteMessage.isPending}
      />

      {/* Bulk Delete Confirm */}
      <ConfirmDialog
        open={confirmBulkDelete}
        title={`Delete ${selectedIds.length} Message${selectedIds.length !== 1 ? "s" : ""}`}
        message={`Are you sure you want to permanently delete ${selectedIds.length} selected message${selectedIds.length !== 1 ? "s" : ""}? This action cannot be undone.`}
        onConfirm={handleBulkDelete}
        onCancel={() => setConfirmBulkDelete(false)}
        loading={bulkDelete.isPending}
      />
    </div>
  );
}
