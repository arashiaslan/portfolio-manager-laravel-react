import { useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useMessageStats } from "../../hooks/useApi";
import {
  LayoutDashboard,
  User,
  FolderKanban,
  Zap,
  Briefcase,
  MessageSquare,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Bell,
  ExternalLink,
  Code2,
} from "lucide-react";
import toast from "react-hot-toast";

// ---------------------------------------------------------------------------
// Navigation items
// ---------------------------------------------------------------------------
const NAV_ITEMS = [
  {
    label: "Dashboard",
    to: "/admin/dashboard",
    icon: LayoutDashboard,
    description: "Overview & stats",
  },
  {
    label: "Profile",
    to: "/admin/profile",
    icon: User,
    description: "Personal information",
  },
  {
    label: "Projects",
    to: "/admin/projects",
    icon: FolderKanban,
    description: "Portfolio projects",
  },
  {
    label: "Skills",
    to: "/admin/skills",
    icon: Zap,
    description: "Skills & proficiency",
  },
  {
    label: "Experience",
    to: "/admin/experiences",
    icon: Briefcase,
    description: "Work & education",
  },
  {
    label: "Messages",
    to: "/admin/messages",
    icon: MessageSquare,
    description: "Contact messages",
    badge: true, // Will show unread count
  },
  {
    label: "Settings",
    to: "/admin/settings",
    icon: Settings,
    description: "Website settings",
  },
];

// ---------------------------------------------------------------------------
// Sidebar NavLink item
// ---------------------------------------------------------------------------
function SidebarItem({ item, unreadCount, collapsed, onClick }) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      onClick={onClick}
      className={({ isActive }) =>
        [
          "group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative",
          isActive
            ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
        ].join(" ")
      }
    >
      {({ isActive }) => (
        <>
          <span className="relative flex-shrink-0">
            <Icon
              size={18}
              className={isActive ? "text-white" : "text-gray-500 group-hover:text-gray-700"}
            />
            {/* Unread badge on icon when collapsed */}
            {item.badge && unreadCount > 0 && collapsed && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </span>

          {!collapsed && (
            <>
              <span className="flex-1 truncate">{item.label}</span>

              {/* Unread badge */}
              {item.badge && unreadCount > 0 && (
                <span
                  className={[
                    "flex-shrink-0 min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center",
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-red-100 text-red-600",
                  ].join(" ")}
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </>
          )}
        </>
      )}
    </NavLink>
  );
}

// ---------------------------------------------------------------------------
// Main AdminLayout
// ---------------------------------------------------------------------------
export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen]       = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loggingOut, setLoggingOut]         = useState(false);

  // Fetch unread message count
  const { data: statsData } = useMessageStats();
  const unreadCount = statsData?.data?.unread ?? 0;

  // Close mobile sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Close mobile sidebar on ESC
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  // Prevent body scroll when mobile sidebar is open
  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  // -------------------------------------------------------------------------
  // Handlers
  // -------------------------------------------------------------------------
  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.success("Logged out successfully.");
      navigate("/admin/login", { replace: true });
    } catch {
      toast.error("Logout failed. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  // -------------------------------------------------------------------------
  // Derived
  // -------------------------------------------------------------------------
  const userInitials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "A";

  // Current page title
  const currentNavItem = NAV_ITEMS.find((item) =>
    location.pathname.startsWith(item.to)
  );
  const pageTitle = currentNavItem?.label ?? "Admin";

  // -------------------------------------------------------------------------
  // Sidebar content (shared between mobile and desktop)
  // -------------------------------------------------------------------------
  const SidebarContent = ({ collapsed = false }) => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div
        className={[
          "flex items-center gap-3 px-4 py-5 border-b border-gray-100",
          collapsed ? "justify-center px-2" : "",
        ].join(" ")}
      >
        <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-md">
          <Code2 size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-sm font-bold text-gray-900 truncate">
              Portfolio Admin
            </p>
            <p className="text-[10px] text-gray-400 truncate">
              Content Manager
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-0.5">
        {!collapsed && (
          <p className="px-3 mb-2 text-[10px] font-semibold text-gray-400 uppercase tracking-widest">
            Navigation
          </p>
        )}

        {NAV_ITEMS.map((item) => (
          <SidebarItem
            key={item.to}
            item={item}
            unreadCount={unreadCount}
            collapsed={collapsed}
            onClick={() => setSidebarOpen(false)}
          />
        ))}
      </nav>

      {/* Bottom: View site + User info */}
      <div className="border-t border-gray-100 p-2 space-y-1">
        {/* View public site */}
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className={[
            "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-gray-500",
            "hover:bg-gray-100 hover:text-gray-700 transition-all duration-200",
            collapsed ? "justify-center" : "",
          ].join(" ")}
          title="View public site"
        >
          <ExternalLink size={16} className="flex-shrink-0" />
          {!collapsed && <span className="truncate">View Public Site</span>}
        </a>

        {/* User card */}
        <div
          className={[
            "flex items-center gap-3 px-3 py-2.5 rounded-xl bg-gray-50",
            collapsed ? "justify-center" : "",
          ].join(" ")}
        >
          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {userInitials}
          </div>

          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-gray-900 truncate">
                {user?.name ?? "Admin"}
              </p>
              <p className="text-[10px] text-gray-400 truncate">
                {user?.email ?? ""}
              </p>
            </div>
          )}

          {!collapsed && (
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all duration-200 disabled:opacity-50"
              title="Logout"
            >
              {loggingOut ? (
                <div className="w-3 h-3 border-2 border-gray-300 border-t-red-500 rounded-full animate-spin" />
              ) : (
                <LogOut size={14} />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* =======================================================================
          MOBILE — Overlay backdrop
      ======================================================================= */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* =======================================================================
          MOBILE — Slide-in Sidebar
      ======================================================================= */}
      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-2xl transition-transform duration-300 ease-in-out lg:hidden",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        {/* Close button */}
        <button
          onClick={() => setSidebarOpen(false)}
          className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
          aria-label="Close sidebar"
        >
          <X size={16} />
        </button>

        <SidebarContent collapsed={false} />
      </aside>

      {/* =======================================================================
          DESKTOP — Static Sidebar
      ======================================================================= */}
      <aside
        className={[
          "hidden lg:flex flex-col flex-shrink-0 bg-white border-r border-gray-200",
          "transition-all duration-300 ease-in-out",
          sidebarCollapsed ? "w-[68px]" : "w-64",
        ].join(" ")}
      >
        {/* Collapse toggle */}
        <button
          onClick={() => setSidebarCollapsed((prev) => !prev)}
          className={[
            "absolute z-10 top-[60px] bg-white border border-gray-200 rounded-full w-6 h-6",
            "flex items-center justify-center shadow-sm hover:shadow-md",
            "text-gray-400 hover:text-gray-600 transition-all duration-200",
            sidebarCollapsed ? "left-[56px]" : "left-[252px]",
          ].join(" ")}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <ChevronRight
            size={12}
            className={[
              "transition-transform duration-300",
              sidebarCollapsed ? "rotate-0" : "rotate-180",
            ].join(" ")}
          />
        </button>

        <SidebarContent collapsed={sidebarCollapsed} />
      </aside>

      {/* =======================================================================
          Main Content Area
      ======================================================================= */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* -------------------------------------------------------------------
            Top Bar
        ------------------------------------------------------------------- */}
        <header className="flex-shrink-0 h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6">
          {/* Left: Hamburger + Breadcrumb */}
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-all"
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>

            {/* Page title */}
            <div>
              <h1 className="text-base font-semibold text-gray-900">
                {pageTitle}
              </h1>
              <p className="text-xs text-gray-400 hidden sm:block">
                {currentNavItem?.description ?? "Portfolio Management"}
              </p>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {/* Unread messages indicator */}
            {unreadCount > 0 && (
              <NavLink
                to="/admin/messages"
                className="relative w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-all"
                title={`${unreadCount} unread message${unreadCount > 1 ? "s" : ""}`}
              >
                <Bell size={18} />
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              </NavLink>
            )}

            {/* User avatar (desktop) */}
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-gray-200 ml-1">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold cursor-default">
                {userInitials}
              </div>
              <div className="hidden md:block">
                <p className="text-xs font-semibold text-gray-900 leading-none">
                  {user?.name ?? "Admin"}
                </p>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  Administrator
                </p>
              </div>
            </div>

            {/* Logout button (desktop) */}
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-500 hover:text-red-600 hover:bg-red-50 transition-all duration-200 disabled:opacity-50"
              title="Logout"
            >
              {loggingOut ? (
                <div className="w-3.5 h-3.5 border-2 border-gray-300 border-t-red-500 rounded-full animate-spin" />
              ) : (
                <LogOut size={14} />
              )}
              <span className="hidden md:inline">
                {loggingOut ? "Signing out…" : "Logout"}
              </span>
            </button>
          </div>
        </header>

        {/* -------------------------------------------------------------------
            Page Content
        ------------------------------------------------------------------- */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 sm:p-6 max-w-screen-xl mx-auto animate-fade-in">
            <Outlet />
          </div>
        </main>

        {/* -------------------------------------------------------------------
            Footer
        ------------------------------------------------------------------- */}
        <footer className="flex-shrink-0 h-10 border-t border-gray-100 bg-white flex items-center justify-between px-6">
          <p className="text-[11px] text-gray-400">
            Portfolio Manager Admin Panel
          </p>
          <p className="text-[11px] text-gray-400">
            v1.0.0
          </p>
        </footer>
      </div>
    </div>
  );
}
