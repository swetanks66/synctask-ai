import { useState } from "react";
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
  LogOut,
  Menu,
  X,
} from "lucide-react";

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "My Tasks", icon: ListTodo },
  { name: "Board", icon: Columns3 },
  { name: "Today", icon: CalendarDays },
  { name: "Upcoming", icon: CalendarClock },
  { name: "Completed", icon: CheckCircle2 },
  { name: "Insights", icon: ChartNoAxesCombined },
];

const categories = [
  { name: "Work", color: "#8054D5" },
  { name: "Personal", color: "#E8A56B" },
  { name: "Learning", color: "#6495ED" },
  { name: "Health", color: "#559B7E" },
];

export default function Sidebar({ view, onView, onLogout }) {
  const { user } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);

  const fullName = user?.name?.trim() || "User";

  const initials = fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  function handleNavigation(name) {
    onView(name);
    setMenuOpen(false);
  }

  function handleLogout() {
    setMenuOpen(false);
    onLogout();
  }

  return (
    <aside className="panel sidebar flex flex-col">
      {/* Brand and mobile menu */}

      <div className="sidebar-header">
        <div className="flex items-center gap-2 min-w-0">
          <ListChecks size={26} className="text-primary shrink-0" />

          <h2 className="text-xl font-bold m-0 whitespace-nowrap">
            sync<span className="text-primary">Task AI</span>
          </h2>
        </div>

        <div className="mobile-nav-controls">
          <div
            title={fullName}
            className="w-8 h-8 rounded-full bg-primary-light flex items-center justify-center text-primary text-xs font-semibold"
          >
            {initials}
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="workspace-navigation"
            onClick={() => setMenuOpen((previous) => !previous)}
            className="p-2 bg-primary-light text-primary"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {/* Collapsible navigation content */}

      <div
        id="workspace-navigation"
        className={`sidebar-content ${menuOpen ? "is-open" : ""}`}
      >
        {/* User profile */}

        <div className="flex items-center gap-2 mb-6 p-2 rounded-xl bg-primary-light/40">
          <div className="w-9 h-9 shrink-0 rounded-full bg-primary-light flex items-center justify-center text-primary text-sm font-semibold">
            {initials}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="text-xs font-semibold truncate" title={fullName}>
              {fullName}
            </h3>

            <p className="text-[10px] text-muted truncate">
              Personal workspace
            </p>
          </div>
        </div>

        {/* Workspace navigation */}

        <small>WORKSPACE</small>

        <nav aria-label="Workspace navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                type="button"
                className={view === item.name ? "active" : ""}
                aria-current={view === item.name ? "page" : undefined}
                onClick={() => handleNavigation(item.name)}
              >
                <Icon size={18} />

                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        {/* Categories */}

        <div className="mt-4">
          <small>CATEGORIES</small>

          <div className="flex flex-col gap-1 mt-2">
            {categories.map((category) => (
              <button
                key={category.name}
                type="button"
                onClick={() => handleNavigation(category.name)}
                aria-current={view === category.name ? "page" : undefined}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left ${
                  view === category.name
                    ? "bg-primary-light text-primary font-medium"
                    : "bg-transparent hover:bg-primary-light"
                }`}
              >
                <span
                  className="w-2.5 h-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: category.color,
                  }}
                />

                <span>{category.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Logout */}

        <div className="mt-auto pt-6">
          <div className="border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 py-3 rounded-lg bg-red-50 hover:bg-red-100 text-sm text-red-500"
            >
              <LogOut size={18} />

              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
