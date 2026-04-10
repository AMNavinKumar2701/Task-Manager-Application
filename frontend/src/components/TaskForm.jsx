import { useState } from "react";

export function TaskForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(false);

  const handleSubmit = async () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Title is required");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await onAdd(trimmed, description.trim());
      setTitle("");
      setDescription("");
      setExpanded(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="task-form">
      <div className="form-main">
        <input
          className={`form-input ${error ? "input-error" : ""}`}
          type="text"
          placeholder="Add a new task..."
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError("");
          }}
          onKeyDown={handleKey}
          onFocus={() => setExpanded(true)}
          disabled={loading}
          maxLength={200}
        />
        <button
          className="btn-add"
          onClick={handleSubmit}
          disabled={loading || !title.trim()}
        >
          {loading ? <span className="spinner-sm" /> : "+"}
        </button>
      </div>

      {expanded && (
        <div className="form-extra">
          <textarea
            className="form-textarea"
            placeholder="Optional description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            disabled={loading}
          />
        </div>
      )}

      {error && <p className="form-error">{error}</p>}
    </div>
  );
}
