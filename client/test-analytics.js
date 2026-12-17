import assert from "node:assert/strict";

import { getAnalytics, formatDuration } from "./src/utils/analytics.js";

const tasks = [
  {
    title: "Develop authentication API",
    status: "Completed",
    category: "Work",
    priority: "High",
    minutes: 120,
    dueDate: "2020-01-01",
    createdAt: new Date().toISOString(),
    subtasks: [
      { title: "Create API", completed: true },
      { title: "Test API", completed: true },
    ],
  },

  {
    title: "Learn TypeScript",
    status: "In Progress",
    category: "Learning",
    priority: "Medium",
    minutes: 60,
    dueDate: "2099-12-31",
    createdAt: new Date().toISOString(),
    subtasks: [
      { title: "Study generics", completed: true },
      { title: "Practice exercises", completed: false },
    ],
  },

  {
    title: "Plan weekly workout",
    status: "To Do",
    category: "Health",
    priority: "High",
    minutes: 30,
    dueDate: "2020-01-01",
    createdAt: new Date().toISOString(),
    subtasks: [],
  },
];

const analytics = getAnalytics(tasks);

// Test overview statistics

assert.equal(analytics.overview.total, 3);
assert.equal(analytics.overview.completed, 1);
assert.equal(analytics.overview.inProgress, 1);
assert.equal(analytics.overview.pending, 1);
assert.equal(analytics.overview.completionRate, 33);
assert.equal(analytics.overview.estimatedMinutes, 210);
assert.equal(analytics.overview.remainingMinutes, 90);
assert.equal(analytics.overview.overdue, 1);
assert.equal(analytics.overview.highPriorityPending, 1);

// Test subtasks

assert.equal(analytics.subtasks.total, 4);
assert.equal(analytics.subtasks.completed, 3);
assert.equal(analytics.subtasks.completionRate, 75);

// Test duration formatting

assert.equal(formatDuration(210), "3h 30m");
assert.equal(formatDuration(60), "1h");
assert.equal(formatDuration(25), "25m");

// Test weekly activity

assert.equal(analytics.weeklyActivity.length, 7);
assert.equal(analytics.weeklyActivity[6].created, 3);

// Test distributions

for (const distribution of [
  analytics.status,
  analytics.categories,
  analytics.priorities,
]) {
  assert.equal(
    distribution.reduce((sum, item) => sum + item.value, 0),
    3,
  );
}

// Test empty workspace

const empty = getAnalytics([]);

assert.equal(empty.overview.total, 0);
assert.equal(empty.overview.completionRate, 0);
assert.equal(empty.subtasks.completionRate, 0);

// Display results

console.log("\nOverview:");
console.table(analytics.overview);

console.log("\nSubtask statistics:");
console.table(analytics.subtasks);

console.log("\nProductivity summary:");
console.log(analytics.summary);

console.log("\nAll analytics tests passed!");
