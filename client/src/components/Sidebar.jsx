import {
  ListChecks,
  LayoutDashboard,
  Columns3,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";
export default function Sidebar({ view, onView }) {
  const links = [
    ["Overview", LayoutDashboard],
    ["Board", Columns3],
    ["Today", CalendarDays],
    ["Completed", CheckCircle2],
  ];
  return (
    <aside className="panel sidebar">
      <h2 className="brand">
        <ListChecks /> syncTask <span>AI</span>
      </h2>
      <small>WORKSPACE</small>
      <nav>
        {links.map(([name, Icon]) => (
          <button
            key={name}
            className={view === name ? "active" : ""}
            onClick={() => onView(name)}
          >
            <Icon size={18} />
            {name}
          </button>
        ))}
      </nav>
      <small>CATEGORIES</small>
      {["Work", "Personal", "Learning", "Health"].map((x) => (
        <p className="category" key={x}>
          {x}
        </p>
      ))}
    </aside>
  );
}
