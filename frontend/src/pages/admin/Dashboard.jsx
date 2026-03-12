import { useDashboard } from "../../hooks/useApi";
import { Link } from "react-router-dom";
import {
  FolderKanban,
  Zap,
  Briefcase,
  MessageSquare,
  Star,
  Eye,
  EyeOff,
  Mail,
  MailOpen,
  TrendingUp,
  Clock,
  ArrowRight,
  RefreshCw,
  LayoutDashboard,
  Globe,
  BookOpen,
  AlertCircle,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { formatDistanceToNow } from "date-fns";

// ---------------------------------------------------------------------------
// Palette for charts
// ---------------------------------------------------------------------------
const CHART_COLORS = [
  "#6366f1", // indigo
  "#8b5cf6", // violet
  "#06b6d4", // cyan
  "#10b981", // emerald
  "#f59e0b", // amber
  "#f43f5e", // rose
  "#3b82f6", // blue
  "#84cc16", // lime
];

// ---------------------------------------------------------------------------
// Stat Card
// ---------------------------------------------------------------------------
function StatCard({ label, value, sub, icon: Icon, color, to, loading }) {
  const colorMap = {
    indigo:  { bg: "bg-indigo-100",  icon: "text-indigo-600",  ring: "ring-indigo-200" },
    violet:  { bg: "bg-violet-100",  icon: "text-violet-600",  ring: "ring-violet-200" },
    emerald: { bg: "bg-emerald-100", icon: "text-emerald-600", ring: "ring-emerald-200" },
    amber:   { bg: "bg-amber-100",   icon: "text-amber-600",   ring: "ring-amber-200"  },
    red:     { bg: "bg-red-100",     icon: "text-red-600",     ring: "ring-red-200"    },
    blue:    { bg: "bg-blue-100",    icon: "text-blue-600",    ring: "ring-blue-200"   },
  };
  const c = colorMap[color] ?? colorMap.indigo;

  const inner = (
    <div className="card p-5 flex items-center gap-4 hover:shadow-md transition-shadow duration-200">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${c.bg} ring-1 ${c.ring}`}>
        <Icon size={22} className={c.icon} />
      </div>
      <div className="flex-1 min-w-0">
        {loading ? (
          <div className="space-y-2">
            <div className="h-7 w-16 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-24 bg-gray-100 rounded animate-pulse" />
          </div>
        ) : (
          <>
            <p className="text-2xl font-bold text-gray-900 leading-none">{value ?? "—"}</p>
            <p className="text-sm text-gray-500 mt-1 truncate">{label}</p>
            {sub && (
              <p className="text-xs text-gray-400 mt-0.5 truncate">{sub}</p>
            )}
          </>
        )}
      </div>
      {to && !loading && (
        <ArrowRight size={16} className="text-gray-300 flex-shrink-0" />
      )}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block">
        {inner}
      </Link>
    );
  }
  return inner;
}

// ---------------------------------------------------------------------------
// Mini badge
// ---------------------------------------------------------------------------
function MiniStat({ label, value, variant = "default" }) {
  const vars = {
    default: "bg-gray-100 text-gray-700",
    green:   "bg-green-100 text-green-700",
    amber:   "bg-amber-100 text-amber-700",
    red:     "bg-red-100 text-red-700",
    blue:    "bg-blue-100 text-blue-700",
    indigo:  "bg-indigo-100 text-indigo-700",
  };
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-xs text-gray-500">{label}</span>
      <span className={`badge text-xs font-semibold ${vars[variant]}`}>{value}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Recent Message Row
// ---------------------------------------------------------------------------
function MessageRow({ message }) {
  const timeAgo = message.created_at
    ? formatDistanceToNow(new Date(message.created_at), { addSuffix: true })
    : "";

  return (
    <Link
      to="/admin/messages"
      className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors duration-150 group"
    >
      {/* Avatar */}
      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
        {message.name?.[0]?.toUpperCase() ?? "?"}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-gray-900 truncate">
            {message.name}
          </p>
          {!message.is_read && (
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0" />
          )}
        </div>
        <p className="text-xs text-gray-500 truncate mt-0.5">
          {message.subject ?? message.email}
        </p>
        <p className="text-[11px] text-gray-400 mt-1">{timeAgo}</p>
      </div>

      {/* Read indicator */}
      <div className="flex-shrink-0 mt-0.5">
        {message.is_read ? (
          <MailOpen size={14} className="text-gray-300" />
        ) : (
          <Mail size={14} className="text-indigo-500" />
        )}
      </div>
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Recent Project Row
// ---------------------------------------------------------------------------
function ProjectRow({ project }) {
  const timeAgo = project.created_at
    ? formatDistanceToNow(new Date(project.created_at), { addSuffix: true })
    : "";

  return (
    <Link
      to="/admin/projects"
      className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors duration-150"
    >
      {/* Thumbnail */}
      {project.thumbnail ? (
        <img
          src={project.thumbnail}
          alt={project.title}
          className="w-10 h-10 rounded-lg object-cover flex-shrink-0 bg-gray-100"
        />
      ) : (
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center flex-shrink-0">
          <FolderKanban size={16} className="text-indigo-500" />
        </div>
      )}

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 truncate">
          {project.title}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {project.category && (
            <span className="text-[11px] text-gray-400">{project.category}</span>
          )}
          {project.is_featured && (
            <span className="inline-flex items-center gap-0.5 text-[10px] text-amber-600">
              <Star size={9} fill="currentColor" />
              Featured
            </span>
          )}
        </div>
        <p className="text-[11px] text-gray-400 mt-0.5">{timeAgo}</p>
      </div>

      {/* Status */}
      <span
        className={`badge text-[10px] flex-shrink-0 ${
          project.status === "published"
            ? "bg-green-100 text-green-700"
            : "bg-gray-100 text-gray-500"
        }`}
      >
        {project.status}
      </span>
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Custom Tooltip for charts
// ---------------------------------------------------------------------------
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold text-gray-700 mb-1 capitalize">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: <span className="font-bold">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dashboard Page
// ---------------------------------------------------------------------------
export default function Dashboard() {
  const { data, isLoading, isError, refetch, isFetching } = useDashboard();

  const summary  = data?.data?.summary   ?? {};
  const charts   = data?.data?.charts    ?? {};
  const recent   = data?.data?.recent    ?? {};

  // -------------------------------------------------------------------------
  // Build chart data
  // -------------------------------------------------------------------------
  const skillsByCategoryData = Object.entries(charts.skills_by_category ?? {}).map(
    ([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value })
  );

  const projectsByCategoryData = Object.entries(charts.projects_by_category ?? {}).map(
    ([name, value]) => ({ name: name || "Uncategorized", value })
  );

  const projectsByStatusData = Object.entries(charts.projects_by_status ?? {}).map(
    ([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value })
  );

  // -------------------------------------------------------------------------
  // Error state
  // -------------------------------------------------------------------------
  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center">
          <AlertCircle size={24} className="text-red-500" />
        </div>
        <div className="text-center">
          <p className="font-semibold text-gray-800">Failed to load dashboard</p>
          <p className="text-sm text-gray-500 mt-1">
            Unable to fetch statistics from the server.
          </p>
        </div>
        <button
          onClick={() => refetch()}
          className="btn btn-primary btn-sm"
        >
          <RefreshCw size={14} />
          Try Again
        </button>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------
  return (
    <div className="space-y-6 animate-slide-up">
      {/* =====================================================================
          Header
      ===================================================================== */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <LayoutDashboard size={22} className="text-indigo-600" />
            Dashboard
          </h1>
          <p className="page-subtitle">
            Your portfolio at a glance — live stats from the database.
          </p>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="btn btn-outline btn-sm"
          title="Refresh data"
        >
          <RefreshCw size={14} className={isFetching ? "animate-spin" : ""} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* =====================================================================
          Primary Stat Cards
      ===================================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Projects"
          value={summary.projects?.total}
          sub={`${summary.projects?.published ?? 0} published`}
          icon={FolderKanban}
          color="indigo"
          to="/admin/projects"
          loading={isLoading}
        />
        <StatCard
          label="Total Skills"
          value={summary.skills?.total}
          sub={`${summary.skills?.visible ?? 0} visible`}
          icon={Zap}
          color="violet"
          to="/admin/skills"
          loading={isLoading}
        />
        <StatCard
          label="Experiences"
          value={summary.experiences?.total}
          sub={`${summary.experiences?.work ?? 0} work · ${summary.experiences?.education ?? 0} edu`}
          icon={Briefcase}
          color="emerald"
          to="/admin/experiences"
          loading={isLoading}
        />
        <StatCard
          label="Messages"
          value={summary.messages?.total}
          sub={
            summary.messages?.unread > 0
              ? `${summary.messages.unread} unread`
              : "All read"
          }
          icon={MessageSquare}
          color={summary.messages?.unread > 0 ? "red" : "blue"}
          to="/admin/messages"
          loading={isLoading}
        />
      </div>

      {/* =====================================================================
          Secondary Stats Grid
      ===================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Projects breakdown */}
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center">
              <FolderKanban size={14} className="text-indigo-600" />
            </div>
            <p className="text-sm font-semibold text-gray-800">Projects</p>
          </div>
          <div className="divide-y divide-gray-100">
            <MiniStat label="Published"  value={summary.projects?.published  ?? 0} variant="green"  />
            <MiniStat label="Draft"      value={summary.projects?.draft      ?? 0} variant="amber"  />
            <MiniStat label="Featured"   value={summary.projects?.featured   ?? 0} variant="indigo" />
          </div>
        </div>

        {/* Skills breakdown */}
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-violet-100 flex items-center justify-center">
              <Zap size={14} className="text-violet-600" />
            </div>
            <p className="text-sm font-semibold text-gray-800">Skills</p>
          </div>
          <div className="divide-y divide-gray-100">
            <MiniStat label="Visible"   value={summary.skills?.visible ?? 0} variant="green"  />
            <MiniStat label="Hidden"    value={summary.skills?.hidden  ?? 0} variant="amber"  />
            <MiniStat label="Categories" value={skillsByCategoryData.length} variant="indigo" />
          </div>
        </div>

        {/* Experience breakdown */}
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center">
              <Briefcase size={14} className="text-emerald-600" />
            </div>
            <p className="text-sm font-semibold text-gray-800">Experience</p>
          </div>
          <div className="divide-y divide-gray-100">
            <MiniStat label="Work Entries"      value={summary.experiences?.work      ?? 0} variant="blue"   />
            <MiniStat label="Education Entries" value={summary.experiences?.education ?? 0} variant="green"  />
            <MiniStat label="Total Timeline"    value={summary.experiences?.total     ?? 0} variant="indigo" />
          </div>
        </div>

        {/* Messages breakdown */}
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center">
              <MessageSquare size={14} className="text-blue-600" />
            </div>
            <p className="text-sm font-semibold text-gray-800">Messages</p>
          </div>
          <div className="divide-y divide-gray-100">
            <MiniStat label="Unread" value={summary.messages?.unread ?? 0} variant={summary.messages?.unread > 0 ? "red" : "default"} />
            <MiniStat label="Read"   value={summary.messages?.read   ?? 0} variant="green" />
            <MiniStat label="Total"  value={summary.messages?.total  ?? 0} variant="indigo" />
          </div>
        </div>
      </div>

      {/* =====================================================================
          Charts Row
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Projects by Category — Bar chart */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="section-title mb-0">Projects by Category</p>
              <p className="text-xs text-gray-400 mt-0.5">
                Distribution of published projects
              </p>
            </div>
            <TrendingUp size={16} className="text-gray-300" />
          </div>

          {isLoading ? (
            <div className="h-48 bg-gray-100 rounded-xl animate-pulse" />
          ) : projectsByCategoryData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-sm text-gray-400">
              No project data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={190}>
              <BarChart
                data={projectsByCategoryData}
                margin={{ top: 4, right: 4, left: -20, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#9ca3af" }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Projects" radius={[6, 6, 0, 0]}>
                  {projectsByCategoryData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Skills by Category — Pie chart */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="section-title mb-0">Skills by Category</p>
              <p className="text-xs text-gray-400 mt-0.5">Visible skills</p>
            </div>
            <Zap size={16} className="text-gray-300" />
          </div>

          {isLoading ? (
            <div className="h-48 bg-gray-100 rounded-xl animate-pulse" />
          ) : skillsByCategoryData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-sm text-gray-400">
              No skill data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={190}>
              <PieChart>
                <Pie
                  data={skillsByCategoryData}
                  cx="50%"
                  cy="45%"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={3}
                  dataKey="value"
                  nameKey="name"
                >
                  {skillsByCategoryData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => (
                    <span style={{ fontSize: 11, color: "#6b7280" }}>{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* =====================================================================
          Recent Activity Row
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Recent Messages */}
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare size={16} className="text-indigo-600" />
              <p className="text-sm font-semibold text-gray-900">Recent Messages</p>
              {(summary.messages?.unread ?? 0) > 0 && (
                <span className="badge-danger text-[10px] px-2">
                  {summary.messages.unread} unread
                </span>
              )}
            </div>
            <Link
              to="/admin/messages"
              className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
            >
              View all
              <ArrowRight size={12} />
            </Link>
          </div>

          <div className="card-body p-2">
            {isLoading ? (
              <div className="space-y-3 p-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex gap-3 items-center">
                    <div className="w-9 h-9 rounded-full bg-gray-200 animate-pulse flex-shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3.5 bg-gray-200 rounded animate-pulse w-3/4" />
                      <div className="h-3 bg-gray-100 rounded animate-pulse w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (recent.messages ?? []).length === 0 ? (
              <div className="empty-state py-10">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                  <MessageSquare size={18} className="text-gray-400" />
                </div>
                <p className="text-sm text-gray-500">No messages yet</p>
                <p className="text-xs text-gray-400 mt-1">
                  Messages submitted via the contact form will appear here.
                </p>
              </div>
            ) : (
              <div>
                {(recent.messages ?? []).map((message) => (
                  <MessageRow key={message.id} message={message} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Projects */}
        <div className="card">
          <div className="card-header flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderKanban size={16} className="text-indigo-600" />
              <p className="text-sm font-semibold text-gray-900">Recent Projects</p>
            </div>
            <Link
              to="/admin/projects"
              className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
            >
              View all
              <ArrowRight size={12} />
            </Link>
          </div>

          <div className="card-body p-2">
            {isLoading ? (
              <div className="space-y-3 p-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex gap-3 items-center">
                    <div className="w-10 h-10 rounded-lg bg-gray-200 animate-pulse flex-shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3.5 bg-gray-200 rounded animate-pulse w-3/4" />
                      <div className="h-3 bg-gray-100 rounded animate-pulse w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (recent.projects ?? []).length === 0 ? (
              <div className="empty-state py-10">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                  <FolderKanban size={18} className="text-gray-400" />
                </div>
                <p className="text-sm text-gray-500">No projects yet</p>
                <p className="text-xs text-gray-400 mt-1">
                  Add your first project to get started.
                </p>
              </div>
            ) : (
              <div>
                {(recent.projects ?? []).map((project) => (
                  <ProjectRow key={project.id} project={project} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================================
          Quick Actions
      ===================================================================== */}
      <div className="card p-5">
        <p className="section-title mb-4 flex items-center gap-2">
          <Clock size={16} className="text-indigo-600" />
          Quick Actions
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: "Add Project",    to: "/admin/projects",    icon: FolderKanban, color: "text-indigo-600 bg-indigo-50 hover:bg-indigo-100" },
            { label: "Add Skill",      to: "/admin/skills",      icon: Zap,          color: "text-violet-600 bg-violet-50 hover:bg-violet-100" },
            { label: "Add Experience", to: "/admin/experiences", icon: Briefcase,    color: "text-emerald-600 bg-emerald-50 hover:bg-emerald-100" },
            { label: "Edit Profile",   to: "/admin/profile",     icon: Globe,        color: "text-blue-600 bg-blue-50 hover:bg-blue-100" },
            { label: "Read Messages",  to: "/admin/messages",    icon: MailOpen,     color: "text-amber-600 bg-amber-50 hover:bg-amber-100" },
            { label: "Site Settings",  to: "/admin/settings",    icon: BookOpen,     color: "text-slate-600 bg-slate-50 hover:bg-slate-100" },
          ].map(({ label, to, icon: Icon, color }) => (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl text-xs font-medium text-center transition-all duration-200 ${color}`}
            >
              <Icon size={20} />
              {label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
