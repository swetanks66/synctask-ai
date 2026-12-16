import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

import {
  GripVertical,
  CalendarDays,
  Clock,
  Pencil,
  Trash2,
  ListChecks,
} from "lucide-react";

const priorityStyles = {
  High: {
    background: "#FCE8EA",
    color: "#D65D67",
  },
  Medium: {
    background: "#FFF1DC",
    color: "#C48A35",
  },
  Low: {
    background: "#E3F4EB",
    color: "#559B7E",
  },
};

const categoryColors = {
  Work: "#8054D5",
  Personal: "#E9A15E",
  Learning: "#6595E8",
  Health: "#559B7E",
};

export default function KanbanCard({ task, onEdit, onDelete }) {
  // 1. Configure draggable functionality

  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: task.id,
      data: {
        task,
      },
    });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
    position: "relative",
    zIndex: isDragging ? 50 : 1,
  };

  // 2. Priority and category styling

  const priorityStyle = priorityStyles[task.priority] || priorityStyles.Medium;

  const categoryColor = categoryColors[task.category] || "#8B879A";

  // 3. Calculate subtask progress

  const subtasks = task.subtasks || [];

  const completedSubtasks = subtasks.filter(
    (subtask) => subtask.completed,
  ).length;

  const progress =
    subtasks.length > 0
      ? Math.round((completedSubtasks / subtasks.length) * 100)
      : 0;

  // 4. Format due date

  const formattedDate = task.dueDate
    ? new Date(`${task.dueDate}T00:00:00`).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "No deadline";

  // 5. Render task card

  return (
    <article
      ref={setNodeRef}
      style={style}
      className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow"
    >
      {/* Card actions */}

      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          {...listeners}
          {...attributes}
          aria-label={`Drag ${task.title}`}
          className="cursor-grab active:cursor-grabbing text-gray-400 touch-none"
        >
          <GripVertical size={19} />
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="text-gray-400 hover:text-primary"
            aria-label={`Edit ${task.title}`}
          >
            <Pencil size={15} />
          </button>

          <button
            type="button"
            onClick={() => onDelete(task.id)}
            className="text-gray-400 hover:text-red-500"
            aria-label={`Delete ${task.title}`}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Task title */}

      <h3
        className={`font-semibold text-sm break-words ${
          task.status === "Completed"
            ? "line-through text-gray-400"
            : "text-heading"
        }`}
      >
        {task.title}
      </h3>

      {/* Task description */}

      {task.description && (
        <p className="text-xs text-gray-500 mt-2 line-clamp-3">
          {task.description}
        </p>
      )}

      {/* Priority and category */}

      <div className="flex flex-wrap items-center gap-2 mt-4">
        <span
          style={priorityStyle}
          className="text-xs font-medium px-2 py-1 rounded-md"
        >
          {task.priority} priority
        </span>

        <span className="flex items-center gap-1.5 bg-gray-100 text-xs px-2 py-1 rounded-md">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: categoryColor }}
          />

          {task.category}
        </span>
      </div>

      {/* Deadline and estimated time */}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 mt-4 pt-3 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <CalendarDays size={14} />
          {formattedDate}
        </span>

        <span className="flex items-center gap-1.5">
          <Clock size={14} />
          {task.minutes || 0} min
        </span>
      </div>

      {/* Subtask progress */}

      {subtasks.length > 0 && (
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
            <span className="flex items-center gap-1.5">
              <ListChecks size={15} />
              {completedSubtasks}/{subtasks.length} subtasks
            </span>

            <span>{progress}%</span>
          </div>

          <div className="h-1.5 bg-primary-light rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </article>
  );
}
