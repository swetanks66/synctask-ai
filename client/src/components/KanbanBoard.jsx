import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCenter,
} from "@dnd-kit/core";

import KanbanColumn from "./KanbanColumn.jsx";

const statuses = ["To Do", "In Progress", "Completed"];

export default function KanbanBoard({
  tasks,
  onStatus,
  onEdit,
  onDelete,
  onAddTask,
}) {
  // 1. Configure drag sensors

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor),
  );

  // 2. Handle task movement

  function handleDragEnd(event) {
    const { active, over } = event;

    if (!over) return;

    const taskId = active.id;
    const newStatus = over.id;

    if (!statuses.includes(newStatus)) return;

    const task = tasks.find((item) => item.id === taskId);

    if (!task || task.status === newStatus) {
      return;
    }

    onStatus(taskId, newStatus);
  }

  // 3. Render Kanban board

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 items-start">
        {statuses.map((status) => {
          const columnTasks = tasks.filter((task) => task.status === status);

          return (
            <KanbanColumn
              key={status}
              status={status}
              tasks={columnTasks}
              onEdit={onEdit}
              onDelete={onDelete}
              onAddTask={onAddTask}
            />
          );
        })}
      </div>
    </DndContext>
  );
}
