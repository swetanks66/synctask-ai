import { ListTodo } from "lucide-react";
import TaskItem from "./TaskItem.jsx";

const columns = [
  {
    title: "To Do",
    color: "#8B879A",
  },
  {
    title: "In Progress",
    color: "#E9A15E",
  },
  {
    title: "Completed",
    color: "#559B7E",
  },
];

export default function TaskList({
  tasks,
  board,
  onStatus,
  onDelete,
  onEdit,
  onToggleSubtask,
}) {
  // Kanban board view

  if (board) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {columns.map((column) => {
          const columnTasks = tasks.filter(
            (task) => task.status === column.title,
          );

          return (
            <section
              key={column.title}
              className="bg-[#F3F2F7] rounded-2xl p-3 min-h-60"
            >
              <div className="flex items-center gap-2 mb-4">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    backgroundColor: column.color,
                  }}
                />

                <h3 className="font-semibold text-sm">{column.title}</h3>

                <span className="ml-auto bg-white rounded-lg px-2 py-1 text-xs text-gray-500">
                  {columnTasks.length}
                </span>
              </div>

              <div className="space-y-3">
                {columnTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onStatus={onStatus}
                    onDelete={onDelete}
                    onEdit={onEdit}
                    onToggleSubtask={onToggleSubtask}
                  />
                ))}

                {columnTasks.length === 0 && (
                  <p className="text-center text-xs text-gray-400 py-8">
                    No tasks
                  </p>
                )}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  // Empty state

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="bg-[#EEE5FC] text-[#8054D5] p-4 rounded-2xl mb-4">
          <ListTodo size={32} />
        </div>

        <h3 className="font-semibold">No tasks found</h3>

        <p className="text-sm text-gray-500 mt-2">
          Create a new task or change your search.
        </p>
      </div>
    );
  }

  // Standard list view

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onStatus={onStatus}
          onDelete={onDelete}
          onEdit={onEdit}
          onToggleSubtask={onToggleSubtask}
        />
      ))}
    </div>
  );
}
