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
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor),
  );
  function handleDragEnd({ active, over }) {
    if (!over || !statuses.includes(over.id)) return;
    const task = tasks.find((item) => item.id === active.id);
    if (task && task.status !== over.id) onStatus(active.id, over.id);
  }
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <div
        className="overflow-x-auto pb-3 min-w-0"
        tabIndex={0}
        aria-label="Kanban board, scroll horizontally to view columns"
      >
        <div
          className="grid gap-4 items-start"
          style={{ gridTemplateColumns: "repeat(3, minmax(220px, 1fr))" }}
        >
          {statuses.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              tasks={tasks.filter((task) => task.status === status)}
              onEdit={onEdit}
              onDelete={onDelete}
              onAddTask={onAddTask}
            />
          ))}
        </div>
      </div>
    </DndContext>
  );
}
