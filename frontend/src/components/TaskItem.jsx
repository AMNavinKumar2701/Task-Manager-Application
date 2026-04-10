import { useState } from "react";

export function TaskItem({ task, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDesc, setEditDesc] = useState(task.description || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (!editTitle.trim()) {
      setError("Title cannot be empty");
      return;
    }
    setLoading(true);
    try {
      await onEdit(task.id, editTitle.trim(), editDesc.trim());
      setEditing(false);
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditTitle(task.title);
    setEditDesc(task.description || "");
    setEditing(false);
    setError("");
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSave(); }
    if (e.key === "Escape") handleCancel();
  };

  const date = new Date(task.createdAt).toLocaleDateString("en-US", {
    month: "short", day: "numeric",
  });

  return (
    <div className={`task-item ${task.completed ? "task-done" : ""} ${loading ? "task-busy" : ""}`}>
      <button
        className={`task-check ${task.completed ? "checked" : ""}`}
        onClick={() => onToggle(task.id)}
        aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
      >
        {task.completed && (
          <svg viewBox="0 0 12 12" fill="none">
            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      <div className="task-body">
        {editing ? (
          <div className="task-edit">
            <input
              className={`edit-input ${error ? "input-error" : ""}`}
              value={editTitle}
              onChange={(e) => { setEditTitle(e.target.value); setError(""); }}
              onKeyDown={handleKey}
              autoFocus
              maxLength={200}
            />
            <textarea
              className="edit-textarea"
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              placeholder="Description..."
              rows={2}
            />
            {error && <p className="item-error">{error}</p>}
            <div className="edit-actions">
              <button className="btn-save" onClick={handleSave} disabled={loading}>
                {loading ? "Saving…" : "Save"}
              </button>
              <button className="btn-cancel" onClick={handleCancel}>Cancel</button>
            </div>
          </div>
        ) : (
          <>
            <span className="task-title">{task.title}</span>
            {task.description && (
              <span className="task-desc">{task.description}</span>
            )}
            <span className="task-date">{date}</span>
          </>
        )}
      </div>

      {!editing && (
        <div className="task-actions">
          <button className="btn-icon btn-edit" onClick={() => setEditing(true)} title="Edit">
            <svg viewBox="0 0 16 16" fill="none">
              <path d="M11.5 2.5l2 2L5 13H3v-2L11.5 2.5z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
            </svg>
          </button>
          <button className="btn-icon btn-delete" onClick={() => onDelete(task.id)} title="Delete">
            <svg viewBox="0 0 16 16" fill="none">
              <path d="M3 5h10M6 5V3h4v2M7 8v4M9 8v4M4 5l1 8h6l1-8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
