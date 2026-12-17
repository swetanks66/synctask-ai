import { useState } from "react";
import { useAuth } from "./context/AuthContext.jsx";

import { ListTodo, Clock, CircleCheck, CalendarX, Plus } from "lucide-react";

import Sidebar from "./components/Sidebar.jsx";
import TaskList from "./components/TaskList.jsx";
import Assistant from "./components/Assistant.jsx";
import Greeting from "./components/Greeting.jsx";
import StatsCard from "./components/StatsCard.jsx";
import TaskForm from "./components/TaskForm.jsx";
import TaskFilters from "./components/TaskFilters.jsx";
import KanbanBoard from "./components/KanbanBoard.jsx";

// Get today's date

const today = () => new Date().toLocaleDateString("en-CA");

// Initial sample tasks

const initial = [
  {
    id: 1,
    title: "Design dashboard layout",
    description: "",
    category: "Work",
    priority: "High",
    status: "In Progress",
    minutes: 45,
    dueDate: today(),
    subtasks: [],
  },
  {
    id: 2,
    title: "Practice TypeScript",
    description: "",
    category: "Learning",
    priority: "Medium",
    status: "To Do",
    minutes: 30,
    dueDate: today(),
    subtasks: [],
  },
  {
    id: 3,
    title: "Initialize project",
    description: "",
    category: "Work",
    priority: "Low",
    status: "Completed",
    minutes: 15,
    dueDate: today(),
    subtasks: [],
  },
];

export default function Dashboard() {
  const { user, logout } = useAuth();
  // 1. Application state

  const [tasks, setTasks] = useState(initial);

  const [view, setView] = useState("Overview");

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

  // 2. Dashboard statistics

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

  // 3. Search and sidebar navigation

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

  // 4. Filtering and sorting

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
          return tasks.indexOf(a) - tasks.indexOf(b);

        case "newest":
        default:
          return tasks.indexOf(b) - tasks.indexOf(a);
      }
    });

  // 5. Open task creation modal

  function openTaskForm(status = "To Do") {
    setDefaultStatus(status);
    setEditingTask(null);
    setShowTaskForm(true);
  }

  // 6. Open task editing modal

  function editTask(task) {
    setEditingTask(task);
    setShowTaskForm(true);
  }

  // 7. Close task modal

  function closeTaskForm() {
    setShowTaskForm(false);
    setEditingTask(null);
  }

  // 8. Create or update task

  function saveTask(taskData) {
    if (editingTask) {
      setTasks((prevTasks) =>
        prevTasks.map((task) =>
          task.id === editingTask.id
            ? {
                ...task,
                ...taskData,
                id: task.id,
              }
            : task,
        ),
      );
    } else {
      setTasks((prevTasks) => [
        ...prevTasks,
        {
          ...taskData,
          id: taskData.id ?? crypto.randomUUID(),
        },
      ]);
    }

    closeTaskForm();
  }

  // 9. Update task status

  function updateStatus(id, status) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id
          ? {
              ...task,
              status,
            }
          : task,
      ),
    );
  }

  // 10. Delete task

  function deleteTask(id) {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
  }

  // 11. Toggle individual subtask

  function toggleSubtask(taskId, subtaskId) {
    setTasks((prevTasks) =>
      prevTasks.map((task) => {
        if (task.id !== taskId) {
          return task;
        }

        return {
          ...task,

          subtasks: (task.subtasks || []).map((subtask) =>
            subtask.id === subtaskId
              ? {
                  ...subtask,
                  completed: !subtask.completed,
                }
              : subtask,
          ),
        };
      }),
    );
  }

  // 12. Dashboard layout

  return (
    <div className="layout">
      {/* Left sidebar */}
      <Sidebar view={view} onView={setView} onLogout={logout} />
      {/* Main dashboard */}
      <main className="panel main">
        {/* Greeting and Daily Momentum */}

        <Greeting name={user?.name?.split(" ")[0] || "User"} tasks={tasks} />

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
            onClick={() => openTaskForm()}
            className="bg-primary text-white rounded-xl px-4 py-3 flex items-center gap-2"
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

        {/* Switch between Kanban and list view */}

        {view === "Board" ? (
          <KanbanBoard
            tasks={filteredTasks}
            onStatus={updateStatus}
            onDelete={deleteTask}
            onEdit={editTask}
            onAddTask={openTaskForm}
          />
        ) : (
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
      {/* Right sidebar - AI assistant and focus engine */}
      <Assistant tasks={tasks} />
      {/* Create and edit task modal */}
      {showTaskForm && (
        <TaskForm
          task={editingTask}
          defaultStatus={defaultStatus}
          onClose={closeTaskForm}
          onSave={saveTask}
        />
      )}
    </div>
  );
}
