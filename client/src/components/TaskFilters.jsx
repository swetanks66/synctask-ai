import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  ChevronDown,
} from "lucide-react";

const fields = [
  {
    name: "priority",
    label: "Priority",
    options: [
      ["All", "All priorities"],
      ["High", "High"],
      ["Medium", "Medium"],
      ["Low", "Low"],
    ],
  },
  {
    name: "category",
    label: "Category",
    options: [
      ["All", "All categories"],
      ["Work", "Work"],
      ["Personal", "Personal"],
      ["Learning", "Learning"],
      ["Health", "Health"],
    ],
  },
  {
    name: "status",
    label: "Status",
    options: [
      ["All", "All statuses"],
      ["To Do", "To Do"],
      ["In Progress", "In Progress"],
      ["Completed", "Completed"],
    ],
  },
  {
    name: "sort",
    label: "Sort by",
    options: [
      ["newest", "Newest first"],
      ["oldest", "Oldest first"],
      ["priority", "Priority"],
      ["deadline", "Due date"],
      ["alphabetical", "A–Z"],
    ],
  },
];

export default function TaskFilters({ query, setQuery, filters, setFilters }) {
  function updateFilter(name, value) {
    setFilters((previous) => ({ ...previous, [name]: value }));
  }
  function resetFilters() {
    setQuery("");
    setFilters({
      priority: "All",
      category: "All",
      status: "All",
      sort: "newest",
    });
  }
  return (
    <section className="task-filters mb-4 space-y-4">
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
        />
        <input
          type="search"
          placeholder="Search tasks..."
          aria-label="Search tasks"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full border border-gray-200 rounded-xl py-3 pr-4"
          style={{ paddingLeft: 40 }}
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium">
          <SlidersHorizontal size={16} /> Filters
        </div>
        <button
          type="button"
          onClick={resetFilters}
          className="flex items-center gap-2 text-sm bg-primary-light text-primary"
        >
          <RotateCcw size={14} /> Reset filters
        </button>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {fields.map(({ name, label, options }) => (
          <label key={name} className="block min-w-0 space-y-1">
            <span className="text-xs text-muted">{label}</span>
            <div className="relative">
              <select
                value={filters[name]}
                onChange={(e) => updateFilter(name, e.target.value)}
                className="w-full text-sm rounded-xl bg-white"
                style={{
                  appearance: "none",
                  WebkitAppearance: "none",
                  height: 44,
                  padding: "0 30px 0 12px",
                }}
              >
                {options.map(([value, text]) => (
                  <option key={value} value={value}>
                    {text}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={15}
                className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted"
              />
            </div>
          </label>
        ))}
      </div>
    </section>
  );
}
