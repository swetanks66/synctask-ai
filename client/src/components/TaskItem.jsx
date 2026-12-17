import { useState, useEffect, useRef } from "react";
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
  High: { color: "#C34E59", background: "#FCE8EA" },
  Medium: { color: "#C48A35", background: "#FFF1DC" },
  Low: { color: "#559B7E", background: "#E3F4EB" },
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
  const [showMenu, setShowMenu] = useState(false);
  const [showSubtasks, setShowSubtasks] = useState(false);
  const menuRef = useRef(null);
  useEffect(() => {
    if (!showMenu) return;
    function outside(event) {
      if (!menuRef.current?.contains(event.target)) setShowMenu(false);
    }
    function escape(event) {
      if (event.key === "Escape") {
        setShowMenu(false);
        menuRef.current?.querySelector("button")?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [showMenu]);
  const isCompleted = task.status === "Completed";
  const subtasks = task.subtasks || [];
  const completedSubtasks = subtasks.filter((item) => item.completed).length;
  const progress = subtasks.length
    ? Math.round((completedSubtasks / subtasks.length) * 100)
    : 0;
  const priority = priorityStyles[task.priority] || priorityStyles.Medium;
  const deadline = task.dueDate
    ? new Date(`${task.dueDate.slice(0, 10)}T00:00:00`)
    : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isOverdue = deadline && deadline < today && !isCompleted;
  const formattedDate =
    deadline && !Number.isNaN(deadline.getTime())
      ? deadline.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "No deadline";
  return (
    <article className="bg-white border border-gray-200 rounded-2xl p-4 hover:shadow-sm transition-shadow min-w-0">
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={isCompleted}
          onChange={() =>
            onStatus(task.id, isCompleted ? "To Do" : "Completed")
          }
          aria-label={`Complete ${task.title}`}
          className="mt-1 w-4 h-4 shrink-0 cursor-pointer"
        />
        <div className="flex-1 min-w-0">
          <h3
            className={`font-semibold block wrap-anywhere ${isCompleted ? "line-through text-gray-400" : "text-heading"}`}
          >
            {task.title}
          </h3>
          {task.description && (
            <p className="text-sm text-gray-500 mt-1 whitespace-pre-wrap wrap-anywhere">
              {task.description}
            </p>
          )}
        </div>
        <div ref={menuRef} className="relative shrink-0">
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
            <div className="absolute right-0 top-full mt-2 w-36 bg-white border border-gray-200 rounded-xl shadow-lg z-20 p-1 space-y-1">
              <button
                type="button"
                onClick={() => {
                  setShowMenu(false);
                  onEdit(task);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm bg-white hover:bg-gray-100"
              >
                <Pencil size={15} /> Edit task
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowMenu(false);
                  if (window.confirm(`Delete "${task.title}"?`))
                    onDelete(task.id);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm bg-white hover:bg-red-50 text-red-600"
              >
                <Trash2 size={15} /> Delete task
              </button>
            </div>
          )}
        </div>
      </div>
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
        <div className="relative">
          <select
            value={task.status}
            aria-label={`Status of ${task.title}`}
            onChange={(e) => onStatus(task.id, e.target.value)}
            className="text-xs border border-gray-200 rounded-lg"
            style={{
              appearance: "none",
              WebkitAppearance: "none",
              height: 34,
              padding: "0 30px 0 10px",
            }}
          >
            <option>To Do</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>
          <ChevronDown
            size={14}
            className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-muted"
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-gray-500">
        <span
          className="flex items-center gap-2"
          style={{ color: isOverdue ? "#DC2626" : undefined }}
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
      {subtasks.length > 0 && (
        <div className="mt-4 pt-3 border-t border-gray-100">
          <button
            type="button"
            aria-expanded={showSubtasks}
            onClick={() => setShowSubtasks((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 text-xs mb-3 bg-transparent p-0"
          >
            <span className="flex items-center gap-2 text-gray-500">
              <CheckSquare size={15} /> Subtasks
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
          <div
            role="progressbar"
            aria-label={`Subtask progress for ${task.title}`}
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          {showSubtasks && (
            <div className="flex flex-col gap-2 mt-3">
              {subtasks.map((item) => (
                <label
                  key={item.id}
                  className="flex items-start gap-3 bg-gray-50 hover:bg-gray-100 rounded-xl p-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={item.completed}
                    disabled={!onToggleSubtask}
                    onChange={() => onToggleSubtask?.(task.id, item.id)}
                    className="mt-1 w-4 h-4 shrink-0"
                  />
                  <span
                    className={`text-sm wrap-anywhere min-w-0 ${item.completed ? "line-through text-gray-400" : "text-gray-700"}`}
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
