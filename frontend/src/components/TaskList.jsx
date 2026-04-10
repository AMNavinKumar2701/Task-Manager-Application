import { TaskItem } from "./TaskItem";

export function TaskList({ tasks, loading, error, onToggle, onDelete, onEdit, filter }) {
  if (loading) {
    return (
      <div className="state-center">
        <div className="spinner" />
        <p className="state-label">Loading tasks…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-center state-error">
        <span className="state-icon">⚠</span>
        <p className="state-label">{error}</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    const messages = {
      all: { icon: "◎", text: "No tasks yet. Add one above." },
      completed: { icon: "○", text: "No completed tasks." },
      incomplete: { icon: "●", text: "All tasks are done!" },
    };
    const msg = messages[filter] || messages.all;
    return (
      <div className="state-center state-empty">
        <span className="state-icon">{msg.icon}</span>
        <p className="state-label">{msg.text}</p>
      </div>
    );
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <li key={task.id} className="task-list-item">
          <TaskItem
            task={task}
            onToggle={onToggle}
            onDelete={onDelete}
            onEdit={onEdit}
          />
        </li>
      ))}
    </ul>
  );
}
