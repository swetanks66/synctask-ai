export default function Greeting({ name, tasks = [] }) {
  const now = new Date();
  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const formattedDate = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const remaining = tasks.filter((task) => task.status !== "Completed").length;
  return (
    <div className="rounded-2xl p-5 sm:p-6 bg-gradient-to-r from-[#EEE5FC] to-[#E1EDF8]">
      <p className="text-xs text-muted uppercase mb-2">{formattedDate}</p>
      <h1 className="text-2xl sm:text-3xl font-bold text-heading wrap-break-word">
        {greeting}, {name || "User"}!
      </h1>
      <p className="text-sm text-muted mt-2">
        Small steps today create big results tomorrow.
      </p>
      <p className="text-sm font-medium text-primary mt-4">
        {remaining
          ? `${remaining} ${remaining === 1 ? "task" : "tasks"} remaining in your workspace.`
          : tasks.length
            ? "All tasks completed. Great work!"
            : "Create your first task to get started."}
      </p>
    </div>
  );
}
