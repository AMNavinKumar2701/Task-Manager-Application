import { useState } from "react";
import { useTasks } from "./hooks/useTasks";
import { TaskForm } from "./components/TaskForm";
import { TaskList } from "./components/TaskList";
import { FilterBar } from "./components/FilterBar";

export default function App() {
  const [filter, setFilter] = useState("all");
  const { tasks: allTasks, loading, error, addTask, toggleTask, editTask, deleteTask } =
    useTasks("all");

  const counts = {
    all: allTasks.length,
    incomplete: allTasks.filter((t) => !t.completed).length,
    completed: allTasks.filter((t) => t.completed).length,
  };

  const filteredTasks = allTasks.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const handleFilterChange = (f) => setFilter(f);

  return (
    <div className="app">
      <div className="noise" />
      <div className="container">
        <header className="header">
          <div className="header-top">
            <div className="logo">
              <span className="logo-mark">◆</span>
              <span className="logo-text">TaskFlow</span>
            </div>
            <div className="header-stat">
              <span className="stat-num">{counts.incomplete}</span>
              <span className="stat-label">remaining</span>
            </div>
          </div>
          <p className="header-sub">Track what matters. Ship what counts.</p>
        </header>

        <main className="main">
          <TaskForm onAdd={addTask} />

          <div className="section">
            <FilterBar
              filter={filter}
              onChange={handleFilterChange}
              counts={counts}
            />
            <TaskList
              tasks={filteredTasks}
              loading={loading}
              error={error}
              onToggle={toggleTask}
              onDelete={deleteTask}
              onEdit={editTask}
              filter={filter}
            />
          </div>
        </main>

        <footer className="footer">
          <span>TaskFlow — Built with React + Express</span>
        </footer>
      </div>
    </div>
  );
}
