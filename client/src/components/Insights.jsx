import { useMemo } from "react";

import {
  ListTodo,
  CheckCircle2,
  Target,
  Clock,
  AlertCircle,
  TrendingUp,
  ChartNoAxesCombined,
  ListChecks,
  Lightbulb,
  Flag,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { getAnalytics, formatDuration } from "../utils/analytics.js";

// Shared chart styles

const tooltipStyle = {
  borderRadius: "12px",
  border: "1px solid #EEE5FC",
  boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
  fontSize: "12px",
};

// Reusable metric card

function MetricCard({ title, value, subtitle, icon: Icon, color, background }) {
  return (
    <div className="panel p-4 min-w-0">
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
        style={{ backgroundColor: background }}
      >
        <Icon size={21} color={color} />
      </div>

      <p className="text-xs text-gray-500">{title}</p>

      <h3 className="text-2xl font-bold mt-1" style={{ color }}>
        {value}
      </h3>

      <p className="text-xs text-gray-400 mt-2">{subtitle}</p>
    </div>
  );
}

// Reusable chart panel

function ChartPanel({ title, subtitle, children }) {
  return (
    <section className="panel p-5 min-w-0">
      <h3 className="font-semibold text-base">{title}</h3>

      <p className="text-xs text-gray-500 mt-1 mb-5">{subtitle}</p>

      {children}
    </section>
  );
}

// Empty chart state

function EmptyChart({ message }) {
  return (
    <div className="h-52 flex flex-col items-center justify-center text-gray-400 gap-3">
      <ChartNoAxesCombined size={36} />

      <p className="text-sm text-center">{message}</p>
    </div>
  );
}

// Main Insights component

export default function Insights({ tasks = [] }) {
  const analytics = useMemo(() => getAnalytics(tasks), [tasks]);

  const {
    overview,
    status,
    categories,
    priorities,
    weeklyActivity,
    subtasks,
    summary,
  } = analytics;

  const activeStatus = status.filter((item) => item.value > 0);

  const hasWeeklyActivity = weeklyActivity.some((item) => item.created > 0);

  const summaryColors = {
    neutral: {
      background: "#F3F2F7",
      color: "#8054D5",
    },

    warning: {
      background: "#FFF1E5",
      color: "#B77935",
    },

    success: {
      background: "#E5F4EC",
      color: "#559B7E",
    },

    focus: {
      background: "#EEE5FC",
      color: "#8054D5",
    },
  };

  const summaryTheme = summaryColors[summary.tone] || summaryColors.neutral;

  return (
    <div className="space-y-5 min-w-0">
      {/* Insights heading */}

      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Productivity Insights</h1>

          <p className="text-sm text-gray-500 mt-1">
            Understand your progress. Build better habits.
          </p>
        </div>

        <div
          className="p-3 rounded-xl shrink-0"
          style={{ backgroundColor: "#EEE5FC" }}
        >
          <ChartNoAxesCombined size={24} color="#8054D5" />
        </div>
      </div>

      {/* Overview metric cards */}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <MetricCard
          title="Total tasks"
          value={overview.total}
          subtitle="All workspace tasks"
          icon={ListTodo}
          color="#8054D5"
          background="#EEE5FC"
        />

        <MetricCard
          title="Completed"
          value={overview.completed}
          subtitle={`${overview.inProgress} in progress`}
          icon={CheckCircle2}
          color="#559B7E"
          background="#E5F4EC"
        />

        <MetricCard
          title="Completion rate"
          value={`${overview.completionRate}%`}
          subtitle="Overall task progress"
          icon={Target}
          color="#8054D5"
          background="#EEE5FC"
        />

        <MetricCard
          title="Estimated workload"
          value={formatDuration(overview.estimatedMinutes)}
          subtitle="Total estimated duration"
          icon={Clock}
          color="#6495ED"
          background="#E8EFFD"
        />
      </div>

      {/* Weekly task activity */}

      <ChartPanel
        title="Weekly task activity"
        subtitle="Tasks created during the last seven days"
      >
        {hasWeeklyActivity ? (
          <div className="w-full h-64 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weeklyActivity}
                margin={{
                  top: 10,
                  right: 10,
                  left: -20,
                  bottom: 0,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#EEEAF3"
                />

                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 12,
                    fill: "#888",
                  }}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 12,
                    fill: "#888",
                  }}
                />

                <Tooltip
                  contentStyle={tooltipStyle}
                  cursor={{ fill: "#F3F2F7" }}
                  labelFormatter={(_, items) => items?.[0]?.payload?.date || ""}
                />

                <Bar
                  dataKey="created"
                  name="Tasks created"
                  fill="#8054D5"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={38}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChart message="No tasks created during the last seven days." />
        )}
      </ChartPanel>

      {/* Status and category charts */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Task status */}

        <ChartPanel
          title="Task status"
          subtitle="Distribution of your current tasks"
        >
          {overview.total > 0 ? (
            <>
              <div className="relative h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={activeStatus}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={activeStatus.length > 1 ? 3 : 0}
                      stroke="none"
                    >
                      {activeStatus.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>

                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>

                <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold">{overview.total}</span>

                  <span className="text-xs text-gray-500">Total tasks</span>
                </div>
              </div>

              <div className="space-y-3 mt-3">
                {status.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{
                          backgroundColor: item.color,
                        }}
                      />

                      <span className="text-gray-600">{item.name}</span>
                    </div>

                    <span className="font-semibold">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyChart message="No task data available." />
          )}
        </ChartPanel>

        {/* Category breakdown */}

        <ChartPanel
          title="Category breakdown"
          subtitle="How your tasks are distributed"
        >
          {overview.total > 0 ? (
            <div className="space-y-6 py-3">
              {categories.map((item) => {
                const percent = Math.round((item.value / overview.total) * 100);

                return (
                  <div key={item.name}>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="font-medium">{item.name}</span>

                      <span className="text-gray-500 text-xs">
                        {item.value} tasks · {percent}%
                      </span>
                    </div>

                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${percent}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyChart message="Create tasks to see category insights." />
          )}
        </ChartPanel>
      </div>

      {/* Priority and subtask analytics */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartPanel
          title="Priority distribution"
          subtitle="Understand the urgency of your workload"
        >
          {overview.total > 0 ? (
            <div className="w-full h-52 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={priorities}
                  margin={{
                    top: 10,
                    right: 5,
                    left: -20,
                    bottom: 0,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#EEEAF3"
                  />

                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                  />

                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
                    cursor={{ fill: "#F3F2F7" }}
                  />

                  <Bar
                    dataKey="value"
                    name="Tasks"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={45}
                  >
                    {priorities.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChart message="No priority data available." />
          )}
        </ChartPanel>

        {/* Subtask completion */}

        <ChartPanel
          title="Subtask progress"
          subtitle="Small steps towards bigger goals"
        >
          <div className="flex flex-col items-center py-3">
            <div
              className="relative w-32 h-32 rounded-full flex items-center justify-center"
              style={{
                background: `conic-gradient(
                  #8054D5 ${subtasks.completionRate}%,
                  #EEE5FC ${subtasks.completionRate}%
                )`,
              }}
            >
              <div className="w-27 h-27 rounded-full bg-white flex flex-col items-center justify-center">
                <ListChecks size={20} color="#8054D5" />

                <span className="text-2xl font-bold mt-1">
                  {subtasks.completionRate}%
                </span>

                <span className="text-xs text-gray-500">Completed</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 w-full mt-5 text-center">
              <div>
                <p className="font-bold text-lg">{subtasks.total}</p>
                <p className="text-xs text-gray-500">Total</p>
              </div>

              <div>
                <p className="font-bold text-lg text-green-600">
                  {subtasks.completed}
                </p>
                <p className="text-xs text-gray-500">Completed</p>
              </div>

              <div>
                <p className="font-bold text-lg text-primary">
                  {subtasks.remaining}
                </p>
                <p className="text-xs text-gray-500">Remaining</p>
              </div>
            </div>
          </div>
        </ChartPanel>
      </div>

      {/* Additional workload indicators */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <MetricCard
          title="Overdue tasks"
          value={overview.overdue}
          subtitle="Unfinished past deadlines"
          icon={AlertCircle}
          color="#EF7777"
          background="#FDEAEA"
        />

        <MetricCard
          title="High priority pending"
          value={overview.highPriorityPending}
          subtitle="Tasks needing attention"
          icon={Flag}
          color="#E8A56B"
          background="#FFF1E5"
        />

        <MetricCard
          title="Remaining workload"
          value={formatDuration(overview.remainingMinutes)}
          subtitle="Estimated unfinished workload"
          icon={TrendingUp}
          color="#8054D5"
          background="#EEE5FC"
        />
      </div>

      {/* Rule-based productivity summary */}

      <section
        className="rounded-2xl p-5"
        style={{
          backgroundColor: summaryTheme.background,
        }}
      >
        <div className="flex items-start gap-3">
          <Lightbulb
            size={24}
            color={summaryTheme.color}
            className="shrink-0 mt-1"
          />

          <div>
            <p
              className="text-xs font-semibold mb-1"
              style={{ color: summaryTheme.color }}
            >
              PRODUCTIVITY SUMMARY
            </p>

            <h3 className="font-semibold">{summary.title}</h3>

            <p className="text-sm text-gray-600 mt-2 leading-relaxed">
              {summary.message}
            </p>

            <p className="text-xs text-gray-500 mt-3">
              Personalized using your current task statistics.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
