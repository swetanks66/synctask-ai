import { useState } from "react";

import {
  CalendarDays,
  Clock,
  MoreHorizontal,
  Pencil,
  Trash2,
  CheckSquare,
} from "lucide-react";

const priorityStyles = {
  High: {
    color: "#C34E59",
    background: "#FCE8EA",
  },
  Medium: {
    color: "#C48A35",
    background: "#FFF1DC",
  },
  Low: {
    color: "#559B7E",
    background: "#E3F4EB",
  },
};

const categoryStyles = {
  Work: "#8054D5",
  Personal: "#E9A15E",
  Learning: "#6495ED",
  Health: "#559B7E",
};

export default function TaskItem({ task, onStatus, onDelete, onEdit }) {
  const [showMenu, setShowMenu] = useState(false);

  const isCompleted = task.status === "Completed";

  const subtasks = task.subtasks || [];

  const completedSubtasks = subtasks.filter((item) => item.completed).length;

  const progress = subtasks.length
    ? Math.round((completedSubtasks / subtasks.length) * 100)
    : 0;

  const priority = priorityStyles[task.priority] || priorityStyles.Medium;

  const deadline = task.dueDate ? new Date(`${task.dueDate}T00:00:00`) : null;

  const currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);

  const isOverdue = deadline && deadline < currentDate && !isCompleted;

  const formattedDate = deadline
    ? deadline.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "No deadline";

  function handleComplete() {
    onStatus(task.id, isCompleted ? "To Do" : "Completed");
  }

  function handleEdit() {
    setShowMenu(false);
    onEdit(task);
  }

  function handleDelete() {
    setShowMenu(false);

    if (window.confirm(`Delete "${task.title}"?`)) {
      onDelete(task.id);
    }
  }

  return (
    <article className="bg-white border border-gray-200 rounded-2xl p-4 hover:shadow-sm transition-shadow">
      {/* Task header */}

      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={isCompleted}
          onChange={handleComplete}
          aria-label={`Complete ${task.title}`}
          className="mt-1 w-4 h-4 shrink-0 accent-[#8054D5] cursor-pointer"
        />

        <div className="flex-1 min-w-0">
          <h3
            className={`font-semibold break-words ${
              isCompleted ? "line-through text-gray-400" : "text-heading"
            }`}
          >
            {task.title}
          </h3>

          {task.description && (
            <p className="text-sm text-gray-500 mt-1 break-words">
              {task.description}
            </p>
          )}
        </div>

        {/* Action menu */}

        <div className="relative">
          <button
            type="button"
            aria-label="Task actions"
            aria-expanded={showMenu}
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 rounded-lg"
          >
            <MoreHorizontal size={20} />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-full mt-2 w-36 bg-white border border-gray-200 rounded-xl shadow-lg z-20 p-1">
              <button
                type="button"
                onClick={handleEdit}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm"
              >
                <Pencil size={15} />
                Edit task
              </button>

              <button
                type="button"
                onClick={handleDelete}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm"
                style={{ color: "#DC2626" }}
              >
                <Trash2 size={15} />
                Delete task
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Priority and category */}

      <div className="flex flex-wrap items-center gap-2 mt-4">
        <span
          className="text-xs font-medium px-3 py-1 rounded-lg"
          style={{
            color: priority.color,
            backgroundColor: priority.background,
          }}
        >
          {task.priority} priority
        </span>

        <span className="flex items-center gap-2 text-xs bg-gray-100 px-3 py-1 rounded-lg">
          <span
            className="w-2 h-2 rounded-full"
            style={{
              backgroundColor: categoryStyles[task.category] || "#8B879A",
            }}
          />

          {task.category}
        </span>

        <select
          value={task.status}
          aria-label={`Status of ${task.title}`}
          onChange={(e) => onStatus(task.id, e.target.value)}
          className="text-xs border border-gray-200 rounded-lg px-2 py-1"
        >
          <option>To Do</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
      </div>

      {/* Deadline and duration */}

      <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-gray-500">
        <span
          className="flex items-center gap-2"
          style={{
            color: isOverdue ? "#DC2626" : undefined,
          }}
        >
          <CalendarDays size={15} />

          {formattedDate}

          {isOverdue && " · Overdue"}
        </span>

        <span className="flex items-center gap-2">
          <Clock size={15} />
          {task.minutes || 25} min
        </span>
      </div>

      {/* Subtask progress */}

      {subtasks.length > 0 && (
        <div className="mt-4 pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="flex items-center gap-2 text-gray-500">
              <CheckSquare size={15} />
              Subtask progress
            </span>

            <span className="text-primary font-medium">
              {completedSubtasks}/{subtasks.length}
            </span>
          </div>

          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${progress}%`,
                backgroundColor: "#8054D5",
              }}
            />
          </div>
        </div>
      )}
    </article>
  );
}
