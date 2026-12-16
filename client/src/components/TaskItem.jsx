import { useState } from "react";

import {
  CalendarDays,
  Clock,
  MoreHorizontal,
  Pencil,
  Trash2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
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

export default function TaskItem({
  task,
  onStatus,
  onDelete,
  onEdit,
  onToggleSubtask,
}) {
  // 1. Local UI state

  const [showMenu, setShowMenu] = useState(false);
  const [showSubtasks, setShowSubtasks] = useState(false);

  // 2. Task completion status

  const isCompleted = task.status === "Completed";

  // 3. Subtask progress

  const subtasks = task.subtasks || [];

  const completedSubtasks = subtasks.filter((item) => item.completed).length;

  const progress = subtasks.length
    ? Math.round((completedSubtasks / subtasks.length) * 100)
    : 0;

  // 4. Priority styling

  const priority = priorityStyles[task.priority] || priorityStyles.Medium;

  // 5. Deadline calculation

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

  // 6. Task actions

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

  // 7. Render task card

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
            onClick={() => setShowMenu((prev) => !prev)}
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

      {/* Subtask management */}

      {subtasks.length > 0 && (
        <div className="mt-4 pt-3 border-t border-gray-100">
          {/* Expand or collapse subtasks */}

          <button
            type="button"
            aria-expanded={showSubtasks}
            onClick={() => setShowSubtasks((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 text-xs mb-3"
            style={{
              background: "transparent",
              padding: 0,
              border: "none",
            }}
          >
            <span className="flex items-center gap-2 text-gray-500">
              <CheckSquare size={15} />
              Subtasks
            </span>

            <span className="flex items-center gap-2 text-primary font-medium">
              {completedSubtasks}/{subtasks.length}
              <span>· {progress}%</span>
              {showSubtasks ? (
                <ChevronUp size={16} />
              ) : (
                <ChevronDown size={16} />
              )}
            </span>
          </button>

          {/* Progress bar */}

          <div
            role="progressbar"
            aria-label={`Subtask progress for ${task.title}`}
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden"
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progress}%`,
                backgroundColor: "#8054D5",
              }}
            />
          </div>

          {/* Expandable subtask list */}

          {showSubtasks && (
            <div className="flex flex-col gap-2 mt-3">
              {subtasks.map((item) => (
                <label
                  key={item.id}
                  className="flex items-center gap-3 bg-gray-50 hover:bg-gray-100 rounded-xl p-3 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={item.completed}
                    disabled={!onToggleSubtask}
                    onChange={() => onToggleSubtask?.(task.id, item.id)}
                    className="w-4 h-4 shrink-0 accent-[#8054D5] cursor-pointer"
                  />

                  <span
                    className={`text-sm break-words min-w-0 ${
                      item.completed
                        ? "line-through text-gray-400"
                        : "text-gray-700"
                    }`}
                  >
                    {item.title}
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
