import { useState } from "react";
import { X, ListPlus, Plus, Trash2, ListChecks } from "lucide-react";

export default function TaskForm({
  onClose,
  onSave,
  task = null,
  defaultStatus = "To Do",
}) {
  const [form, setForm] = useState({
    title: task?.title || "",
    description: task?.description || "",
    priority: task?.priority || "Medium",
    category: task?.category || "Work",
    status: task?.status || defaultStatus,
    dueDate: task?.dueDate || new Date().toLocaleDateString("en-CA"),
    minutes: task?.minutes || 25,
    subtasks: task?.subtasks || [],
  });

  const [subtask, setSubtask] = useState("");
  const [error, setError] = useState("");

  const totalSubtasks = form.subtasks.length;

  const completedSubtasks = form.subtasks.filter(
    (item) => item.completed,
  ).length;

  const subtaskProgress =
    totalSubtasks > 0
      ? Math.round((completedSubtasks / totalSubtasks) * 100)
      : 0;

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function addSubtask() {
    if (!subtask.trim()) return;

    setForm((prev) => ({
      ...prev,
      subtasks: [
        ...prev.subtasks,
        {
          id: crypto.randomUUID(),
          title: subtask.trim(),
          completed: false,
        },
      ],
    }));

    setSubtask("");
  }

  function removeSubtask(id) {
    setForm((prev) => ({
      ...prev,
      subtasks: prev.subtasks.filter((item) => item.id !== id),
    }));
  }

  function toggleSubtask(id) {
    setForm((prev) => ({
      ...prev,
      subtasks: prev.subtasks.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!form.title.trim()) {
      setError("Task title is required.");
      return;
    }

    if (Number(form.minutes) < 1) {
      setError("Estimated time must be positive.");
      return;
    }

    onSave({
      ...form,
      id: task?.id || crypto.randomUUID(),
      title: form.title.trim(),
      minutes: Number(form.minutes),
    });
  }

  const inputStyle =
    "w-full border border-gray-200 rounded-xl px-3 py-3 outline-none focus:border-purple-500 bg-white";

  return (
    <div
      className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
        className="bg-white rounded-3xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header */}

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-primary-light text-primary p-3 rounded-xl">
              <ListPlus size={24} />
            </div>

            <div>
              <h2 id="task-form-title" className="text-xl font-bold">
                {task ? "Edit task" : "Create new task"}
              </h2>

              <p className="text-sm text-gray-500">
                Organize your work, one task at a time.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Task title */}

          <div>
            <label className="block text-sm font-medium mb-2">
              Task title *
            </label>

            <input
              className={inputStyle}
              name="title"
              aria-label="Task title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Develop authentication API"
              autoFocus
              required
            />
          </div>

          {/* Description */}

          <div>
            <label className="block text-sm font-medium mb-2">
              Description
            </label>

            <textarea
              className={inputStyle}
              name="description"
              aria-label="Description"
              value={form.description}
              onChange={handleChange}
              placeholder="What needs to be done?"
              rows={3}
            />
          </div>

          {/* Task properties */}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Priority</label>

              <select
                className={inputStyle}
                name="priority"
                aria-label="Priority"
                value={form.priority}
                onChange={handleChange}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Category</label>

              <select
                className={inputStyle}
                name="category"
                aria-label="Category"
                value={form.category}
                onChange={handleChange}
              >
                <option>Work</option>
                <option>Personal</option>
                <option>Learning</option>
                <option>Health</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Due date</label>

              <input
                type="date"
                className={inputStyle}
                name="dueDate"
                aria-label="Due date"
                value={form.dueDate}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Estimated time (minutes)
              </label>

              <input
                type="number"
                min="1"
                className={inputStyle}
                name="minutes"
                aria-label="Estimated time"
                value={form.minutes}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Task status */}

          <div>
            <label className="block text-sm font-medium mb-2">Status</label>

            <div className="flex flex-wrap gap-2">
              {["To Do", "In Progress", "Completed"].map((status) => (
                <button
                  key={status}
                  type="button"
                  aria-pressed={form.status === status}
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      status,
                    }))
                  }
                  className={`px-4 py-2 rounded-xl text-sm ${
                    form.status === status
                      ? "bg-primary text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Subtasks */}

          <div className="border-t border-gray-100 pt-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ListChecks size={20} className="text-primary" />

                <h3 className="font-semibold">Subtasks</h3>
              </div>

              {totalSubtasks > 0 && (
                <span className="text-sm font-semibold text-primary">
                  {subtaskProgress}%
                </span>
              )}
            </div>

            {totalSubtasks > 0 && (
              <div className="mb-4">
                <div className="h-2 bg-primary-light rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-300"
                    style={{
                      width: `${subtaskProgress}%`,
                    }}
                  />
                </div>

                <p className="text-xs text-gray-500 mt-2">
                  {completedSubtasks} of {totalSubtasks} subtasks completed
                </p>
              </div>
            )}

            {form.subtasks.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 bg-gray-50 rounded-xl p-3 mb-2"
              >
                <input
                  type="checkbox"
                  aria-label={`Complete ${item.title}`}
                  checked={item.completed}
                  onChange={() => toggleSubtask(item.id)}
                />

                <span
                  className={`flex-1 text-sm ${
                    item.completed ? "line-through text-gray-400" : ""
                  }`}
                >
                  {item.title}
                </span>

                <button
                  type="button"
                  aria-label={`Delete ${item.title}`}
                  onClick={() => removeSubtask(item.id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}

            <div className="flex gap-2">
              <input
                className={inputStyle}
                placeholder="Enter a subtask"
                aria-label="New subtask"
                value={subtask}
                onChange={(e) => setSubtask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSubtask();
                  }
                }}
              />

              <button
                type="button"
                onClick={addSubtask}
                aria-label="Add subtask"
                className="bg-primary-light text-primary px-4 rounded-xl"
              >
                <Plus size={20} />
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-red-500 text-sm">
              {error}
            </p>
          )}

          {/* Modal footer */}

          <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-5 py-3 rounded-xl bg-primary text-white font-medium"
            >
              {task ? "Save changes" : "Create task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
