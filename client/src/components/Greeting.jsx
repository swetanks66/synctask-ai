export default function Greeting({ name, tasks }) {
  const now = new Date();
  const hour = now.getHours();

  let greeting;

  if (hour < 12) {
    greeting = "Good morning";
  } else if (hour < 17) {
    greeting = "Good afternoon";
  } else {
    greeting = "Good evening";
  }

  const formattedDate = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed",
  ).length;

  const progress =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return (
    <div className="rounded-2xl p-6 bg-gradient-to-r from-[#EEE5FC] to-[#E1EDF8]">
      <p className="text-xs text-muted uppercase mb-2">{formattedDate}</p>

      <h1 className="text-3xl font-bold text-heading">
        {greeting}, {name}!
      </h1>

      <p className="text-sm text-muted mt-2">
        Small steps today create big results tomorrow.
      </p>

      <div className="mt-6">
        <div className="flex justify-between mb-2">
          <span className="text-sm font-medium">Daily momentum</span>

          <span className="text-sm font-semibold text-primary">
            {progress}%
          </span>
        </div>

        <div className="w-full h-2 bg-[#D9C9F0] rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="text-xs text-muted mt-2">
          {completedTasks} of {totalTasks} tasks completed
        </p>
      </div>
    </div>
  );
}
