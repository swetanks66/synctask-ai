import { useState, useRef, useEffect } from "react";

import { createPortal } from "react-dom";

import {
  X,
  ListPlus,
  Plus,
  Trash2,
  ListChecks,
  Sparkles,
  LoaderCircle,
  Info,
} from "lucide-react";

import {
  generateAIDescription,
  generateAISubtasks,
} from "../services/aiService.js";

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

  // AI generation states

  const [aiLoading, setAiLoading] = useState(null);
  const [aiError, setAiError] = useState("");
  const [aiMode, setAiMode] = useState(null);
  const [aiMessage, setAiMessage] = useState("");

  const aiLock = useRef(false);

  const isGenerating = aiLoading !== null;

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const panels = [
      ...document.querySelectorAll(
        ".layout > .main, .layout > .sidebar, .layout > .right",
      ),
    ];
    const styles = panels.map((panel) => panel.style.overflow);
    panels.forEach((panel) => {
      panel.style.overflow = "hidden";
    });
    return () => {
      document.body.style.overflow = previous;
      panels.forEach((panel, index) => {
        panel.style.overflow = styles[index];
      });
    };
  }, []);

  // Subtask progress

  const totalSubtasks = form.subtasks.length;

  const completedSubtasks = form.subtasks.filter(
    (item) => item.completed,
  ).length;

  const subtaskProgress =
    totalSubtasks > 0
      ? Math.round((completedSubtasks / totalSubtasks) * 100)
      : 0;

  // Handle form input changes

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  }

  // Add manual subtask

  function addSubtask() {
    if (!subtask.trim()) return;

    const newSubtask = {
      id: crypto.randomUUID(),
      title: subtask.trim(),
      completed: false,
    };

    setForm((prev) => ({
      ...prev,
      subtasks: [...prev.subtasks, newSubtask],
    }));

    setSubtask("");
  }

  // Edit subtask title

  function editSubtask(id, title) {
    setForm((prev) => ({
      ...prev,
      subtasks: prev.subtasks.map((item) =>
        item.id === id ? { ...item, title } : item,
      ),
    }));
  }

  // Delete subtask

  function removeSubtask(id) {
    setForm((prev) => ({
      ...prev,
      subtasks: prev.subtasks.filter((item) => item.id !== id),
    }));
  }

  // Toggle subtask completion

  function toggleSubtask(id) {
    setForm((prev) => ({
      ...prev,
      subtasks: prev.subtasks.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    }));
  }

  // Generate AI content

  async function handleAIGeneration(type) {
    if (aiLock.current) return;

    if (!form.title.trim()) {
      setAiError("Enter a task title first.");
      return;
    }

    if (form.title.trim().length > 100) {
      setAiError("Task title cannot exceed 100 characters.");
      return;
    }

    // Protect existing description

    if (type === "description" && form.description.trim()) {
      const confirmed = window.confirm(
        "Replace your existing description with a new suggestion?",
      );

      if (!confirmed) return;
    }

    aiLock.current = true;

    setAiLoading(type);
    setAiError("");
    setAiMessage("");

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description,
        category: form.category,
        priority: form.priority,
      };

      // Generate description

      if (type === "description") {
        const result = await generateAIDescription(payload);

        if (
          typeof result.description !== "string" ||
          !result.description.trim()
        ) {
          throw new Error("No valid description was returned.");
        }

        setForm((prev) => ({
          ...prev,
          description: result.description,
        }));

        setAiMode(result.mode);

        setAiMessage("Description generated. You can edit it before saving.");
      }

      // Generate subtasks

      if (type === "subtasks") {
        const result = await generateAISubtasks(payload);

        if (!Array.isArray(result.subtasks)) {
          throw new Error("No valid subtasks were returned.");
        }

        const existingTitles = new Set(
          form.subtasks.map((item) => item.title.trim().toLowerCase()),
        );

        const newSubtasks = [];

        for (const title of result.subtasks) {
          if (typeof title !== "string") continue;

          const cleanTitle = title.trim();
          const normalizedTitle = cleanTitle.toLowerCase();

          if (!cleanTitle || existingTitles.has(normalizedTitle)) {
            continue;
          }

          existingTitles.add(normalizedTitle);

          newSubtasks.push({
            id: crypto.randomUUID(),
            title: cleanTitle,
            completed: false,
          });
        }

        setForm((prev) => ({
          ...prev,
          subtasks: [...prev.subtasks, ...newSubtasks],
        }));

        setAiMode(result.mode);

        setAiMessage(
          newSubtasks.length > 0
            ? `${newSubtasks.length} subtasks added. Review them before saving.`
            : "No new subtasks added. Existing suggestions were preserved.",
        );
      }
    } catch (err) {
      setAiError(
        err.response?.data?.message ||
          err.message ||
          "Unable to generate content. Please try again.",
      );
    } finally {
      aiLock.current = false;
      setAiLoading(null);
    }
  }

  // Save task

  function handleSubmit(e) {
    e.preventDefault();

    if (aiLock.current) return;

    if (!form.title.trim()) {
      setError("Task title is required.");
      return;
    }

    if (!Number.isFinite(Number(form.minutes)) || Number(form.minutes) < 1) {
      setError("Estimated time must be positive.");
      return;
    }

    if (form.subtasks.some((item) => !item.title.trim())) {
      setError("Subtask titles cannot be empty.");
      return;
    }

    setError("");

    onSave({
      ...form,
      id: task?.id || crypto.randomUUID(),
      title: form.title.trim(),
      minutes: Number(form.minutes),
      subtasks: form.subtasks.map((item) => ({
        ...item,
        title: item.title.trim(),
      })),
    });
  }

  function handleClose() {
    if (!aiLock.current) {
      onClose();
    }
  }

  // Shared styles

  const inputStyle =
    "w-full border border-gray-200 rounded-xl px-3 py-3 outline-none focus:border-purple-500 bg-white disabled:opacity-60";

  const aiButtonStyle =
    "flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-primary-light text-primary hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed";

  return createPortal(
    <div
      className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
        className="bg-white rounded-3xl w-full max-w-xl max-h-[90dvh] flex flex-col overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header */}

        <div className="flex items-center justify-between gap-3 p-4 sm:p-6 border-b border-gray-100 shrink-0">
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
            onClick={handleClose}
            disabled={isGenerating}
            aria-label="Close modal"
            className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50"
          >
            <X size={22} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col min-h-0"
          aria-busy={isGenerating}
        >
          <div className="overflow-y-auto min-h-0 overscroll-contain p-4 sm:p-6 space-y-4">
            {/* Sync AI introduction */}

            <div
              className="rounded-xl p-3 mb-5 flex items-center gap-3"
              style={{ backgroundColor: "#EEE5FC" }}
            >
              <Sparkles size={22} className="text-primary shrink-0" />

              <div>
                <h3 className="text-sm font-semibold text-primary">Sync AI</h3>

                <p className="text-xs text-gray-600">
                  Turn your ideas into clear, actionable tasks.
                </p>
              </div>
            </div>

            <fieldset disabled={isGenerating} className="space-y-4 min-w-0">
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
                  maxLength={100}
                  autoFocus
                  required
                />
              </div>

              {/* Description with AI generation */}

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label className="text-sm font-medium">Description</label>

                  <button
                    type="button"
                    className={aiButtonStyle}
                    disabled={isGenerating || !form.title.trim()}
                    onClick={() => handleAIGeneration("description")}
                  >
                    {aiLoading === "description" ? (
                      <>
                        <LoaderCircle size={15} className="animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles size={15} />
                        Generate description
                      </>
                    )}
                  </button>
                </div>

                <textarea
                  className={inputStyle}
                  name="description"
                  aria-label="Description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Write a description or generate one with Sync AI."
                  maxLength={2000}
                  rows={4}
                />
              </div>

              {/* Task properties */}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Priority
                  </label>

                  <select
                    className={inputStyle}
                    style={{
                      appearance: "none",
                      height: 44,
                      paddingRight: 32,
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6' fill='none' stroke='%23777183' stroke-width='2'/%3E%3C/svg%3E")`,
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 12px center",
                    }}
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
                  <label className="block text-sm font-medium mb-2">
                    Category
                  </label>

                  <select
                    className={inputStyle}
                    style={{
                      appearance: "none",
                      height: 44,
                      paddingRight: 32,
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6' fill='none' stroke='%23777183' stroke-width='2'/%3E%3C/svg%3E")`,
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 12px center",
                    }}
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
                  <label className="block text-sm font-medium mb-2">
                    Due date
                  </label>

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

              {/* Subtasks with AI generation */}

              <div className="border-t border-gray-100 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <ListChecks size={20} className="text-primary" />

                    <h3 className="font-semibold">Subtasks</h3>
                  </div>

                  <button
                    type="button"
                    className={aiButtonStyle}
                    disabled={isGenerating || !form.title.trim()}
                    onClick={() => handleAIGeneration("subtasks")}
                  >
                    {aiLoading === "subtasks" ? (
                      <>
                        <LoaderCircle size={15} className="animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles size={15} />
                        Generate subtasks
                      </>
                    )}
                  </button>
                </div>

                {/* Subtask progress */}

                {totalSubtasks > 0 && (
                  <div className="mb-4">
                    <div className="flex justify-between text-xs mb-2">
                      <span className="text-gray-500">
                        {completedSubtasks} of {totalSubtasks} completed
                      </span>

                      <span className="font-semibold text-primary">
                        {subtaskProgress}%
                      </span>
                    </div>

                    <div className="h-2 bg-primary-light rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-300"
                        style={{
                          width: `${subtaskProgress}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Editable subtask list */}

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

                    <textarea
                      rows={2}
                      aria-label="Edit subtask title"
                      value={item.title}
                      onChange={(e) => editSubtask(item.id, e.target.value)}
                      className={`flex-1 min-w-0 bg-white text-sm resize-y leading-relaxed ${
                        item.completed ? "line-through text-gray-400" : ""
                      }`}
                    />

                    <button
                      type="button"
                      aria-label={`Delete ${item.title}`}
                      onClick={() => removeSubtask(item.id)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}

                {/* Add manual subtask */}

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
            </fieldset>

            {/* AI feedback */}

            {isGenerating && (
              <div
                role="status"
                className="flex items-center gap-2 text-sm text-primary"
              >
                <LoaderCircle size={16} className="animate-spin" />
                Sync AI is preparing your suggestions...
              </div>
            )}

            {aiMessage && (
              <div role="status" className="rounded-xl p-3 bg-primary-light">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles size={15} className="text-primary" />

                  <span className="text-xs font-semibold text-primary">
                    {aiMode === "mock"
                      ? "Sync AI · Mock mode"
                      : aiMode === "gemini"
                        ? "Sync AI · Gemini"
                        : "Sync AI"}
                  </span>
                </div>

                <p className="text-xs text-gray-600">{aiMessage}</p>
              </div>
            )}

            {/* AI errors */}

            {aiError && (
              <div
                role="alert"
                className="flex items-start gap-2 bg-red-50 text-red-600 p-3 rounded-xl text-sm"
              >
                <Info size={17} className="shrink-0 mt-0.5" />

                <span>{aiError}</span>
              </div>
            )}

            {/* Form validation errors */}

            {error && (
              <p role="alert" className="text-red-500 text-sm">
                {error}
              </p>
            )}
          </div>
          {/* Modal footer */}

          <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 p-4 shrink-0 bg-white">
            <button
              type="button"
              onClick={handleClose}
              disabled={isGenerating}
              className="px-5 py-3 rounded-xl bg-gray-100 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isGenerating}
              style={{
                backgroundColor: "#8054D5",
                color: "#FFFFFF",
              }}
              className="px-5 py-3 rounded-xl font-medium disabled:opacity-50"
            >
              {task ? "Save changes" : "Create task"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
