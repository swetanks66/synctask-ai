import { useAuth } from "../context/AuthContext.jsx";

import {
  ListChecks,
  LayoutDashboard,
  ListTodo,
  Columns3,
  CalendarDays,
  CalendarClock,
  CheckCircle2,
  ChartNoAxesCombined,
  Settings,
  LogOut,
} from "lucide-react";

// Workspace navigation

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "My Tasks", icon: ListTodo },
  { name: "Board", icon: Columns3 },
  { name: "Today", icon: CalendarDays },
  { name: "Upcoming", icon: CalendarClock },
  { name: "Completed", icon: CheckCircle2 },
  { name: "Insights", icon: ChartNoAxesCombined },
];

// Task categories

const categories = [
  { name: "Work", color: "#8054D5" },
  { name: "Personal", color: "#E8A56B" },
  { name: "Learning", color: "#6495ED" },
  { name: "Health", color: "#559B7E" },
];

export default function Sidebar({ view, onView, onLogout }) {
  // Get authenticated user

  const { user } = useAuth();

  const fullName = user?.name?.trim() || "User";

  // Generate initials dynamically

  const initials = fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <aside className="panel sidebar flex flex-col">
      {/* Brand */}

      <div className="flex items-center gap-2 mb-6">
        <ListChecks size={26} className="text-primary" />

        <h2 className="text-xl font-bold">
          sync<span className="text-primary">Task AI</span>
        </h2>
      </div>

      {/* Dynamic user profile */}

      <div className="flex items-center gap-2 mb-6 p-2 rounded-xl bg-primary-light/40">
        <div className="w-9 h-9 shrink-0 rounded-full bg-primary-light flex items-center justify-center text-primary text-sm font-semibold">
          {initials}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-xs font-semibold truncate" title={fullName}>
            {fullName}
          </h3>

          <p className="text-[10px] text-muted truncate">Personal workspace</p>
        </div>
      </div>

      {/* Workspace navigation */}

      <small>WORKSPACE</small>

      <nav>
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              type="button"
              className={view === item.name ? "active" : ""}
              aria-current={view === item.name ? "page" : undefined}
              onClick={() => onView(item.name)}
            >
              <Icon size={18} />

              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Category navigation */}

      <div className="mt-6">
        <small>CATEGORIES</small>

        <div className="flex flex-col gap-1 mt-2">
          {categories.map((category) => (
            <button
              key={category.name}
              type="button"
              onClick={() => onView(category.name)}
              aria-current={view === category.name ? "page" : undefined}
              style={{
                backgroundColor: view === category.name ? "#EEE5FC" : undefined,

                color: view === category.name ? "#8054D5" : undefined,
              }}
              className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-primary-light text-sm text-left"
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{
                  backgroundColor: category.color,
                }}
              />

              <span>{category.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom navigation */}

      <div className="mt-auto pt-6 border-t border-gray-100">
        <button
          type="button"
          disabled
          title="Settings coming soon"
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm opacity-50 cursor-not-allowed"
        >
          <Settings size={18} />

          <span>Settings</span>
        </button>

        <button
          type="button"
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg hover:bg-red-50 text-sm text-red-500"
          onClick={onLogout}
        >
          <LogOut size={18} />

          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
