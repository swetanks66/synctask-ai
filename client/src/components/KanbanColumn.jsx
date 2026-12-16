import { useDroppable } from "@dnd-kit/core";
import { Plus } from "lucide-react";

import KanbanCard from "./KanbanCard.jsx";

const statusColors = {
  "To Do": "#8B879A",
  "In Progress": "#E9A15E",
  Completed: "#559B7E",
};

export default function KanbanColumn({
  status,
  tasks,
  onEdit,
  onDelete,
  onAddTask,
}) {
  // 1. Configure the drop area

  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  // 2. Get column status color

  const statusColor = statusColors[status] || "#8B879A";

  // 3. Render column

  return (
    <section
      ref={setNodeRef}
      className={`min-w-0 min-h-[400px] rounded-2xl p-3 border-2 transition-colors duration-200 ${
        isOver
          ? "bg-primary-light border-primary"
          : "bg-background border-transparent"
      }`}
    >
      {/* Column header */}

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{
              backgroundColor: statusColor,
            }}
          />

          <h3 className="font-semibold text-sm text-heading">{status}</h3>

          <span className="bg-white text-gray-500 text-xs font-medium px-2 py-1 rounded-lg">
            {tasks.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onAddTask(status)}
          className="text-gray-500 hover:text-primary"
          aria-label={`Add task to ${status}`}
        >
          <Plus size={18} />
        </button>
      </div>

      {/* Task cards */}

      <div className="flex flex-col gap-3">
        {tasks.map((task) => (
          <KanbanCard
            key={task.id}
            task={task}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}

        {/* Empty column */}

        {tasks.length === 0 && (
          <div className="border-2 border-dashed border-gray-300 rounded-xl py-10 text-center">
            <p className="text-sm text-gray-400">No tasks yet</p>

            <p className="text-xs text-gray-400 mt-1">Drop a task here</p>
          </div>
        )}

        {/* Add task button */}

        <button
          type="button"
          onClick={() => onAddTask(status)}
          className="w-full flex items-center justify-center gap-2 border border-dashed border-gray-300 rounded-xl py-3 text-sm text-gray-500 hover:border-primary hover:text-primary transition-colors"
        >
          <Plus size={16} />
          Add task
        </button>
      </div>
    </section>
  );
}
