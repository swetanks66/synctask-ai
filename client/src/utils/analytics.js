// SyncTask AI - Productivity Analytics

const CATEGORY_COLORS = {
  Work: "#8054D5",
  Personal: "#E8A56B",
  Learning: "#6495ED",
  Health: "#559B7E",
};

const STATUS_COLORS = {
  "To Do": "#D8C9F5",
  "In Progress": "#8054D5",
  Completed: "#559B7E",
};

const PRIORITY_COLORS = {
  High: "#EF7777",
  Medium: "#E8A56B",
  Low: "#559B7E",
};

// 1. Calculate percentage safely

function percentage(value, total) {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}

// 2. Convert date to local YYYY-MM-DD

function getDateKey(date) {
  const year = date.getFullYear();

  const month = String(date.getMonth() + 1).padStart(2, "0");

  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// 3. Format estimated duration

export function formatDuration(minutes) {
  const total = Math.max(0, Math.round(Number(minutes) || 0));

  const hours = Math.floor(total / 60);
  const remainingMinutes = total % 60;

  if (hours === 0) {
    return `${remainingMinutes}m`;
  }

  if (remainingMinutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${remainingMinutes}m`;
}

// 4. Calculate overview statistics

export function getOverviewStats(tasks = []) {
  const total = tasks.length;

  const completed = tasks.filter((task) => task.status === "Completed").length;

  const inProgress = tasks.filter(
    (task) => task.status === "In Progress",
  ).length;

  const pending = tasks.filter((task) => task.status === "To Do").length;

  const estimatedMinutes = tasks.reduce(
    (sum, task) => sum + Math.max(0, Number(task.minutes) || 0),
    0,
  );

  const remainingMinutes = tasks
    .filter((task) => task.status !== "Completed")
    .reduce((sum, task) => sum + Math.max(0, Number(task.minutes) || 0), 0);

  const highPriorityPending = tasks.filter(
    (task) => task.priority === "High" && task.status !== "Completed",
  ).length;

  const today = getDateKey(new Date());

  const overdue = tasks.filter(
    (task) =>
      task.dueDate &&
      task.dueDate.slice(0, 10) < today &&
      task.status !== "Completed",
  ).length;

  return {
    total,
    completed,
    inProgress,
    pending,
    completionRate: percentage(completed, total),
    estimatedMinutes,
    remainingMinutes,
    highPriorityPending,
    overdue,
  };
}

// 5. Task status distribution

export function getStatusDistribution(tasks = []) {
  return Object.entries(STATUS_COLORS).map(([name, color]) => ({
    name,
    value: tasks.filter((task) => task.status === name).length,
    color,
  }));
}

// 6. Category distribution

export function getCategoryDistribution(tasks = []) {
  return Object.entries(CATEGORY_COLORS).map(([name, color]) => ({
    name,
    value: tasks.filter((task) => task.category === name).length,
    color,
  }));
}

// 7. Priority distribution

export function getPriorityDistribution(tasks = []) {
  return Object.entries(PRIORITY_COLORS).map(([name, color]) => ({
    name,
    value: tasks.filter((task) => task.priority === name).length,
    color,
  }));
}

// 8. Task activity over the last seven days

export function getWeeklyActivity(tasks = []) {
  const today = new Date();

  const activity = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);

    date.setDate(today.getDate() - i);

    const dateKey = getDateKey(date);

    const created = tasks.filter((task) => {
      if (!task.createdAt) return false;

      const createdDate = new Date(task.createdAt);

      if (Number.isNaN(createdDate.getTime())) {
        return false;
      }

      return getDateKey(createdDate) === dateKey;
    }).length;

    activity.push({
      day: date.toLocaleDateString("en-US", {
        weekday: "short",
      }),

      date: dateKey,
      created,
    });
  }

  return activity;
}

// 9. Overall subtask progress

export function getSubtaskStats(tasks = []) {
  const subtasks = tasks.flatMap((task) => task.subtasks || []);

  const total = subtasks.length;

  const completed = subtasks.filter((subtask) => subtask.completed).length;

  return {
    total,
    completed,
    remaining: total - completed,
    completionRate: percentage(completed, total),
  };
}

// 10. Rule-based productivity summary

export function getProductivitySummary(tasks = []) {
  const stats = getOverviewStats(tasks);

  if (stats.total === 0) {
    return {
      title: "Your productivity journey starts here",
      message:
        "Create your first task to unlock personalized productivity insights.",
      tone: "neutral",
    };
  }

  if (stats.overdue > 0) {
    return {
      title: "Some tasks need your attention",
      message:
        `You have ${stats.overdue} overdue task(s). ` +
        "Review your deadlines and prioritize unfinished work.",
      tone: "warning",
    };
  }

  if (stats.completionRate === 100) {
    return {
      title: "Everything is completed!",
      message:
        "You have completed all your current tasks. Take a moment to review your achievements and plan your next goals.",
      tone: "success",
    };
  }

  if (stats.highPriorityPending > 0) {
    return {
      title: "Focus on what matters most",
      message:
        `You have ${stats.highPriorityPending} unfinished high-priority task(s). ` +
        "Prioritize these tasks to make meaningful progress.",
      tone: "focus",
    };
  }

  if (stats.completionRate >= 70) {
    return {
      title: "You are building strong momentum",
      message:
        `You have completed ${stats.completionRate}% of your tasks. ` +
        "Maintain your consistency and finish your remaining work.",
      tone: "success",
    };
  }

  return {
    title: "Small steps create meaningful progress",
    message:
      `Your current completion rate is ${stats.completionRate}%. ` +
      "Break larger tasks into manageable subtasks and focus on one task at a time.",
    tone: "neutral",
  };
}

// 11. Combined analytics object

export function getAnalytics(tasks = []) {
  return {
    overview: getOverviewStats(tasks),
    status: getStatusDistribution(tasks),
    categories: getCategoryDistribution(tasks),
    priorities: getPriorityDistribution(tasks),
    weeklyActivity: getWeeklyActivity(tasks),
    subtasks: getSubtaskStats(tasks),
    summary: getProductivitySummary(tasks),
  };
}
