import { useState, useEffect, useRef } from "react";

import { useAuth } from "./context/AuthContext.jsx";

import {
  ListTodo,
  Clock,
  CircleCheck,
  CalendarX,
  Plus,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  X,
} from "lucide-react";

import Sidebar from "./components/Sidebar.jsx";
import TaskList from "./components/TaskList.jsx";
import Assistant from "./components/Assistant.jsx";
import Greeting from "./components/Greeting.jsx";
import StatsCard from "./components/StatsCard.jsx";
import TaskForm from "./components/TaskForm.jsx";
import TaskFilters from "./components/TaskFilters.jsx";
import KanbanBoard from "./components/KanbanBoard.jsx";
import Insights from "./components/Insights.jsx";

import {
  getTasks,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask as deleteTaskAPI,
  updateSubtask,
} from "./services/taskService.js";

// Get today's local date

const today = () => new Date().toLocaleDateString("en-CA");

// Extract API error message

function getErrorMessage(error, fallback) {
  return (
    error.response?.data?.errors?.[0]?.message ||
    error.response?.data?.message ||
    fallback
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();

  // 1. Application state

  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [loadFailed, setLoadFailed] = useState(false);

  const [reloadKey, setReloadKey] = useState(0);

  const mutationLock = useRef(false);

  const [view, setView] = useState(() => {
    return sessionStorage.getItem("synctask_view") || "Overview";
  });
  useEffect(() => {
    sessionStorage.setItem("synctask_view", view);
  }, [view]);

  const [query, setQuery] = useState("");

  const [filters, setFilters] = useState({
    priority: "All",
    category: "All",
    status: "All",
    sort: "newest",
  });

  const [showTaskForm, setShowTaskForm] = useState(false);

  const [editingTask, setEditingTask] = useState(null);

  const [defaultStatus, setDefaultStatus] = useState("To Do");

  // 2. Fetch tasks from MongoDB

  useEffect(() => {
    let active = true;

    async function loadTasks() {
      setLoading(true);
      setError("");
      setLoadFailed(false);

      try {
        const data = await getTasks();

        if (active) {
          setTasks(data);
        }
      } catch (error) {
        if (active) {
          setLoadFailed(true);

          setError(getErrorMessage(error, "Unable to load your tasks."));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadTasks();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  // 3. Dashboard statistics

  const totalTasks = tasks.length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress",
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed",
  ).length;

  const currentDate = new Date();

  currentDate.setHours(0, 0, 0, 0);

  const overdueTasks = tasks.filter((task) => {
    if (!task.dueDate || task.status === "Completed") {
      return false;
    }

    const deadline = new Date(`${task.dueDate}T00:00:00`);

    return deadline < currentDate;
  }).length;

  // 4. Search and sidebar navigation

  const categories = ["Work", "Personal", "Learning", "Health"];

  const searchTerm = query.trim().toLowerCase();

  const visible = tasks.filter((task) => {
    const matchesSearch = [task.title, task.description, task.category].some(
      (value) => (value || "").toLowerCase().includes(searchTerm),
    );

    const matchesCompleted =
      view !== "Completed" || task.status === "Completed";

    const matchesToday = view !== "Today" || task.dueDate === today();

    const matchesUpcoming =
      view !== "Upcoming" ||
      (task.dueDate > today() && task.status !== "Completed");

    const matchesCategory =
      !categories.includes(view) || task.category === view;

    return (
      matchesSearch &&
      matchesCompleted &&
      matchesToday &&
      matchesUpcoming &&
      matchesCategory
    );
  });

  // 5. Filtering and sorting

  const priorityOrder = {
    High: 1,
    Medium: 2,
    Low: 3,
  };

  const filteredTasks = visible
    .filter((task) => {
      const matchesPriority =
        filters.priority === "All" || task.priority === filters.priority;

      const matchesCategory =
        filters.category === "All" || task.category === filters.category;

      const matchesStatus =
        filters.status === "All" || task.status === filters.status;

      return matchesPriority && matchesCategory && matchesStatus;
    })
    .sort((a, b) => {
      switch (filters.sort) {
        case "priority":
          return priorityOrder[a.priority] - priorityOrder[b.priority];

        case "deadline":
          return (a.dueDate || "9999-12-31").localeCompare(
            b.dueDate || "9999-12-31",
          );

        case "alphabetical":
          return a.title.localeCompare(b.title);

        case "oldest":
          return (
            new Date(a.createdAt || 0).getTime() -
            new Date(b.createdAt || 0).getTime()
          );

        case "newest":
        default:
          return (
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
          );
      }
    });

  // 6. Open task creation modal

  function openTaskForm(status = "To Do") {
    if (mutationLock.current) return;

    setError("");
    setDefaultStatus(status);
    setEditingTask(null);
    setShowTaskForm(true);
  }

  // 7. Open task editing modal

  function editTask(task) {
    if (mutationLock.current) return;

    setError("");
    setEditingTask(task);
    setShowTaskForm(true);
  }

  // 8. Close task modal

  function closeTaskForm() {
    if (mutationLock.current) return;

    setShowTaskForm(false);
    setEditingTask(null);
  }

  // 9. Replace task with latest database response

  function replaceTask(updatedTask) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === updatedTask.id ? updatedTask : task,
      ),
    );
  }

  // 10. Execute a database mutation safely

  async function runMutation(action, fallback) {
    if (mutationLock.current) return false;

    mutationLock.current = true;

    setSaving(true);
    setError("");

    try {
      await action();

      return true;
    } catch (error) {
      setError(getErrorMessage(error, fallback));

      return false;
    } finally {
      mutationLock.current = false;

      setSaving(false);
    }
  }

  // 11. Create or update task

  async function saveTask(taskData) {
    const success = await runMutation(async () => {
      if (editingTask) {
        const updated = await updateTask(editingTask.id, taskData);

        replaceTask(updated);
      } else {
        const created = await createTask(taskData);

        setTasks((prevTasks) => [created, ...prevTasks]);
      }
    }, "Unable to save task. Please try again.");

    if (success) {
      closeTaskForm();
    }
  }

  // 12. Update task status

  async function updateStatus(id, status) {
    const task = tasks.find((item) => item.id === id);

    if (!task || task.status === status) return;

    await runMutation(async () => {
      const updated = await updateTaskStatus(id, status);

      replaceTask(updated);
    }, "Unable to update task status.");
  }

  // 13. Delete task

  async function deleteTask(id) {
    await runMutation(async () => {
      await deleteTaskAPI(id);

      setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
    }, "Unable to delete task.");
  }

  // 14. Toggle individual subtask

  async function toggleSubtask(taskId, subtaskId) {
    const task = tasks.find((item) => item.id === taskId);

    const subtask = task?.subtasks?.find((item) => item.id === subtaskId);

    if (!subtask) return;

    await runMutation(async () => {
      const updated = await updateSubtask(
        taskId,
        subtaskId,
        !subtask.completed,
      );

      replaceTask(updated);
    }, "Unable to update subtask.");
  }

  const isInsightsView = view === "Insights";

  // 15. Dashboard layout

  return (
    <div className="layout">
      {/* Left sidebar */}

      <Sidebar view={view} onView={setView} onLogout={logout} />

      {/* Main dashboard */}

      <main className="panel main min-w-0">
        {!isInsightsView && (
          <>
            <Greeting
              name={user?.name?.split(" ")[0] || "User"}
              tasks={tasks}
            />

            {/* Dashboard statistics */}

            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 my-4">
              <StatsCard
                title="Total tasks"
                value={totalTasks}
                icon={ListTodo}
                color="#8054D5"
                background="#EEE5FC"
                description="All your tasks"
              />

              <StatsCard
                title="In progress"
                value={inProgressTasks}
                icon={Clock}
                color="#C48A35"
                background="#FFF1DC"
                description="Currently working"
              />

              <StatsCard
                title="Completed"
                value={completedTasks}
                icon={CircleCheck}
                color="#559B7E"
                background="#E3F4EB"
                description="Successfully done"
              />

              <StatsCard
                title="Overdue"
                value={overdueTasks}
                icon={CalendarX}
                color="#D65D67"
                background="#FCE8EA"
                description="Needs attention"
              />
            </div>
          </>
        )}

        {/* API error message */}

        {error && !showTaskForm && (
          <div
            role="alert"
            className="flex items-center gap-3 bg-red-50 text-red-600 rounded-xl p-4 my-4"
          >
            <AlertCircle size={20} className="shrink-0" />

            <p className="flex-1 text-sm">{error}</p>

            {!loadFailed && (
              <button
                type="button"
                aria-label="Dismiss error"
                onClick={() => setError("")}
              >
                <X size={18} />
              </button>
            )}
          </div>
        )}

        {/* Saving indicator */}

        {saving && !showTaskForm && (
          <div
            role="status"
            className="flex items-center gap-2 text-sm text-[#8054D5] my-3"
          >
            <LoaderCircle size={16} className="animate-spin" />
            Saving changes...
          </div>
        )}

        {!isInsightsView && (
          <>
            {/* Task section header */}

            <div className="flex items-center justify-between gap-3 my-5">
              <div>
                <h2 className="font-bold text-xl">
                  {view === "Overview" ? "My tasks" : view}
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  {filteredTasks.length}{" "}
                  {filteredTasks.length === 1 ? "task" : "tasks"}
                </p>
              </div>

              <button
                type="button"
                disabled={loading || saving || loadFailed}
                onClick={() => openTaskForm()}
                style={{
                  backgroundColor: "#8054D5",
                  color: "#FFFFFF",
                }}
                className="rounded-xl px-4 py-3 flex items-center gap-2 disabled:opacity-50"
              >
                <Plus size={18} />
                Create task
              </button>
            </div>

            {/* Search and filters */}

            <TaskFilters
              query={query}
              setQuery={setQuery}
              filters={filters}
              setFilters={setFilters}
            />
          </>
        )}

        {/* Loading state */}

        {loading ? (
          <div
            role="status"
            className="flex flex-col items-center justify-center py-20"
          >
            <LoaderCircle size={36} className="animate-spin text-[#8054D5]" />

            <p className="text-gray-500 mt-4">Loading your workspace...</p>
          </div>
        ) : loadFailed ? (
          /* Failed request state */

          <div className="flex flex-col items-center py-16">
            <AlertCircle size={32} className="text-red-500 mb-4" />

            <h3 className="font-semibold">Unable to load tasks</h3>

            <button
              type="button"
              onClick={() => setReloadKey((prev) => prev + 1)}
              className="flex items-center gap-2 mt-4"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        ) : isInsightsView ? (
          <Insights tasks={tasks} />
        ) : view === "Board" ? (
          /* Kanban board */

          <KanbanBoard
            tasks={filteredTasks}
            onStatus={updateStatus}
            onDelete={deleteTask}
            onEdit={editTask}
            onAddTask={openTaskForm}
          />
        ) : (
          /* Standard task list */

          <TaskList
            tasks={filteredTasks}
            board={false}
            onStatus={updateStatus}
            onDelete={deleteTask}
            onEdit={editTask}
            onToggleSubtask={toggleSubtask}
          />
        )}
      </main>

      {/* Right sidebar */}

      <Assistant tasks={tasks} />

      {/* Create and edit task modal */}

      {showTaskForm && (
        <>
          <TaskForm
            task={editingTask}
            defaultStatus={defaultStatus}
            onClose={closeTaskForm}
            onSave={saveTask}
          />

          {(saving || error) && (
            <div
              role={error ? "alert" : "status"}
              className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] rounded-xl shadow-lg px-5 py-3 text-sm flex items-center gap-2 ${
                error ? "bg-red-50 text-red-600" : "bg-white text-[#8054D5]"
              }`}
            >
              {saving ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Saving task...
                </>
              ) : (
                <>
                  <AlertCircle size={18} />
                  {error}

                  <button
                    type="button"
                    aria-label="Dismiss error"
                    onClick={() => setError("")}
                  >
                    <X size={16} />
                  </button>
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
