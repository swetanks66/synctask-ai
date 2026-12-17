import { useEffect, useMemo, useState } from "react";

import {
  Sparkles,
  Timer,
  Target,
  Zap,
  Clock,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

const DEFAULT_DURATION = 25 * 60;

// Get today's local date

function getToday() {
  const date = new Date();

  const year = date.getFullYear();

  const month = String(date.getMonth() + 1).padStart(2, "0");

  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Rule-based task scoring

function scoreTask(task) {
  const today = getToday();

  const priorityScores = {
    High: 30,
    Medium: 20,
    Low: 10,
  };

  let score = priorityScores[task.priority] || 0;

  const dueDate = task.dueDate?.slice(0, 10);

  if (dueDate && dueDate < today) {
    score += 50;
  } else if (dueDate === today) {
    score += 40;
  }

  if (task.status === "In Progress") {
    score += 15;
  }

  return score;
}

// Find the next recommended task

function getRecommendedTask(tasks) {
  return (
    tasks
      .filter((task) => task.status !== "Completed")
      .sort((a, b) => {
        const scoreDifference = scoreTask(b) - scoreTask(a);

        if (scoreDifference !== 0) {
          return scoreDifference;
        }

        return (a.dueDate || "9999-12-31").localeCompare(
          b.dueDate || "9999-12-31",
        );
      })[0] || null
  );
}

// Explain why a task was recommended

function getRecommendationReason(task) {
  if (!task) return "";

  const today = getToday();

  const dueDate = task.dueDate?.slice(0, 10);

  if (dueDate && dueDate < today) {
    return "This task is overdue and needs your attention.";
  }

  if (dueDate === today) {
    return "This task is due today. Prioritize it to stay on schedule.";
  }

  if (task.priority === "High") {
    return "This is a high-priority task in your workspace.";
  }

  if (task.status === "In Progress") {
    return "Continue your existing work to maintain momentum.";
  }

  return "This is your next recommended task based on priority and deadlines.";
}

// Main Assistant component

export default function Assistant({ tasks = [] }) {
  const [running, setRunning] = useState(false);

  const [seconds, setSeconds] = useState(DEFAULT_DURATION);

  const [duration, setDuration] = useState(DEFAULT_DURATION);

  const [showRecommendation, setShowRecommendation] = useState(false);

  const [focusTask, setFocusTask] = useState("");

  const [endTime, setEndTime] = useState(null);

  // Workspace momentum

  const completed = tasks.filter((task) => task.status === "Completed").length;

  const momentum =
    tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

  // Recommended task

  const nextTask = useMemo(() => getRecommendedTask(tasks), [tasks]);

  // Timestamp-based focus timer

  useEffect(() => {
    if (!running || !endTime) return;

    function tick() {
      const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));

      setSeconds(remaining);

      if (remaining === 0) {
        setRunning(false);
        setEndTime(null);
      }
    }

    tick();

    const interval = setInterval(tick, 250);

    return () => clearInterval(interval);
  }, [running, endTime]);

  // Start or pause focus session

  function toggleTimer() {
    if (running) {
      const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));

      setSeconds(remaining);
      setRunning(false);
      setEndTime(null);

      return;
    }

    const remaining = seconds === 0 ? duration : seconds;

    setSeconds(remaining);

    setEndTime(Date.now() + remaining * 1000);

    setRunning(true);
  }

  // Reset focus session

  function resetTimer() {
    setRunning(false);
    setEndTime(null);
    setSeconds(duration);
  }

  // Change session duration

  function changeDuration(minutes) {
    const newDuration = minutes * 60;

    setRunning(false);
    setEndTime(null);
    setDuration(newDuration);
    setSeconds(newDuration);
    setFocusTask("");
  }

  // Start focus on recommended task

  function startRecommendedTask() {
    if (!nextTask) return;

    if (running && !window.confirm("Replace your current focus session?")) {
      return;
    }

    const minutes = Math.max(1, Math.round(Number(nextTask.minutes) || 25));

    const taskDuration = minutes * 60;

    setFocusTask(nextTask.title);
    setDuration(taskDuration);
    setSeconds(taskDuration);

    setEndTime(Date.now() + taskDuration * 1000);

    setRunning(true);
  }

  // Timer formatting

  const displayMinutes = String(Math.floor(seconds / 60)).padStart(2, "0");

  const displaySeconds = String(seconds % 60).padStart(2, "0");

  const timerProgress =
    duration > 0
      ? Math.min(100, Math.max(0, ((duration - seconds) / duration) * 100))
      : 0;

  return (
    <aside className="right">
      {/* Daily Momentum */}

      <section className="panel">
        <h3 className="text-sm font-semibold">
          <Target size={19} className="text-primary" />
          Daily Momentum
        </h3>

        <p className="text-xs text-muted mt-2">Overall workspace completion</p>

        <div className="flex items-end justify-between mt-4">
          <span className="text-3xl font-bold text-primary">{momentum}%</span>

          <span className="text-xs text-muted">
            {completed}/{tasks.length} tasks
          </span>
        </div>

        <div
          className="h-2.5 bg-primary-light rounded-full overflow-hidden mt-3"
          role="progressbar"
          aria-label="Workspace completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={momentum}
        >
          <div
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{
              width: `${momentum}%`,
            }}
          />
        </div>

        <p className="text-xs text-muted mt-3">
          {tasks.length === 0
            ? "Create a task to begin your journey."
            : completed === tasks.length
              ? "All tasks completed. Great work!"
              : "Every completed task moves you forward."}
        </p>
      </section>

      {/* Sync Assistant */}

      <section className="panel assistant">
        <h3>
          <Sparkles size={18} />
          Sync Assistant
        </h3>

        <div className="orb" aria-hidden="true" />

        <h2 className="text-xl font-bold mb-2">Find your focus.</h2>

        <p className="text-sm">Choose your next best action.</p>

        <button
          type="button"
          className="primary w-full flex items-center justify-center gap-2 mt-3"
          onClick={() => setShowRecommendation(true)}
        >
          <Zap size={16} />
          Recommend a task
        </button>

        {/* Recommended task card */}

        {showRecommendation && (
          <div className="mt-4 bg-primary-light/50 rounded-xl p-3 text-left">
            {nextTask ? (
              <>
                <div className="flex items-center gap-2 text-primary mb-2">
                  <Zap size={15} />

                  <span className="text-xs font-semibold">FOCUS ENGINE</span>
                </div>

                <h4 className="text-sm font-semibold wrap-break-word">
                  {nextTask.title}
                </h4>

                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="text-xs bg-white px-2 py-1 rounded-md">
                    {nextTask.priority} priority
                  </span>

                  <span className="text-xs flex items-center gap-1 text-muted">
                    <Clock size={12} />
                    {nextTask.minutes || 25} min
                  </span>
                </div>

                <p className="text-xs leading-relaxed">
                  {getRecommendationReason(nextTask)}
                </p>

                <button
                  type="button"
                  onClick={startRecommendedTask}
                  className="primary w-full flex items-center justify-center gap-2 text-sm mt-2"
                >
                  Start this task
                  <ArrowRight size={15} />
                </button>
              </>
            ) : (
              <div className="text-center py-2">
                <CheckCircle2 size={28} className="text-success mx-auto" />

                <p className="text-sm font-medium">
                  {tasks.length === 0
                    ? "Your workspace is empty."
                    : "All tasks completed!"}
                </p>
              </div>
            )}
          </div>
        )}

        <small className="text-[10px] leading-relaxed">
          Rule-based Focus Engine · Gemini-powered task generation
        </small>
      </section>

      {/* Focus timer */}

      <section className="panel">
        <h3>
          <Timer size={19} className="text-primary" />
          Sync Focus
        </h3>

        <p className="text-xs text-muted mt-2">
          One task. One focused session.
        </p>

        {/* Duration presets */}

        <div className="grid grid-cols-3 gap-2 mt-4">
          {[15, 25, 50].map((minutes) => (
            <button
              key={minutes}
              type="button"
              disabled={running}
              aria-pressed={duration === minutes * 60}
              onClick={() => changeDuration(minutes)}
              className={`text-xs px-2 py-2 rounded-lg disabled:opacity-50 ${
                duration === minutes * 60
                  ? "bg-primary-light text-primary font-semibold"
                  : "bg-gray-100 text-muted"
              }`}
            >
              {minutes} min
            </button>
          ))}
        </div>

        {/* Timer display */}

        <div className="text-center">
          <div className="timer text-heading">
            {displayMinutes}:{displaySeconds}
          </div>

          <div
            className="h-2 bg-primary-light rounded-full overflow-hidden"
            role="progressbar"
            aria-label="Focus session progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(timerProgress)}
          >
            <div
              className="h-full bg-primary rounded-full transition-all"
              style={{
                width: `${timerProgress}%`,
              }}
            />
          </div>

          <p className="text-xs text-muted mt-3" role="status">
            {seconds === 0
              ? "Focus session completed!"
              : running
                ? "Focus session in progress"
                : seconds === duration
                  ? "Ready to focus"
                  : "Session paused"}
          </p>
        </div>

        {/* Selected focus task */}

        {focusTask && (
          <div className="bg-primary-light/50 rounded-lg p-3 mt-3">
            <p className="text-[10px] text-primary font-semibold">
              FOCUSING ON
            </p>

            <p className="text-xs font-medium mt-1 wrap-break-word">
              {focusTask}
            </p>
          </div>
        )}

        {/* Timer controls */}

        <div className="flex gap-2 mt-4">
          <button
            type="button"
            onClick={toggleTimer}
            className="primary flex-1 flex items-center justify-center gap-2 text-sm"
          >
            {running ? <Pause size={16} /> : <Play size={16} />}

            {running
              ? "Pause"
              : seconds === 0
                ? "Restart"
                : seconds === duration
                  ? "Start"
                  : "Resume"}
          </button>

          <button
            type="button"
            onClick={resetTimer}
            aria-label="Reset focus timer"
            title="Reset timer"
            className="bg-gray-100 flex items-center justify-center px-3"
          >
            <RotateCcw size={17} />
          </button>
        </div>
      </section>
    </aside>
  );
}
