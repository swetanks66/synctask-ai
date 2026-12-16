import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";

export default function TaskFilters({ query, setQuery, filters, setFilters }) {
  function updateFilter(name, value) {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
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

  const selectStyle =
    "w-full min-h-10 border border-gray-200 rounded-xl px-3 py-2 bg-white text-sm";

  return (
    <section className="task-filters mb-4 space-y-4">
      {/* Search bar */}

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
          style={{ paddingLeft: "40px" }}
        />
      </div>

      {/* Filter heading */}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium">
          <SlidersHorizontal size={16} />
          Filters
        </div>

        <button
          type="button"
          onClick={resetFilters}
          className="flex items-center gap-2 text-sm"
          style={{ color: "#8054D5" }}
        >
          <RotateCcw size={14} />
          Reset filters
        </button>
      </div>

      {/* Filter dropdowns */}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <label className="space-y-1">
          <span className="text-xs text-gray-500">Priority</span>

          <select
            value={filters.priority}
            onChange={(e) => updateFilter("priority", e.target.value)}
            className={selectStyle}
          >
            <option value="All">All priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </label>

        <label className="space-y-1">
          <span className="text-xs text-gray-500">Category</span>

          <select
            value={filters.category}
            onChange={(e) => updateFilter("category", e.target.value)}
            className={selectStyle}
          >
            <option value="All">All categories</option>
            <option value="Work">Work</option>
            <option value="Personal">Personal</option>
            <option value="Learning">Learning</option>
            <option value="Health">Health</option>
          </select>
        </label>

        <label className="space-y-1">
          <span className="text-xs text-gray-500">Status</span>

          <select
            value={filters.status}
            onChange={(e) => updateFilter("status", e.target.value)}
            className={selectStyle}
          >
            <option value="All">All statuses</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </label>

        <label className="space-y-1">
          <span className="text-xs text-gray-500">Sort by</span>

          <select
            value={filters.sort}
            onChange={(e) => updateFilter("sort", e.target.value)}
            className={selectStyle}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="priority">Priority</option>
            <option value="deadline">Due date</option>
            <option value="alphabetical">A–Z</option>
          </select>
        </label>
      </div>
    </section>
  );
}
