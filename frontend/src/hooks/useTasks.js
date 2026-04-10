import { useState, useEffect, useCallback } from "react";
import { api } from "../api/tasks";

export function useTasks(filter) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getAll(filter);
      setTasks(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const addTask = async (title, description) => {
    const res = await api.create(title, description);
    setTasks((prev) => [res.data, ...prev]);
    return res.data;
  };

  const toggleTask = async (id) => {
    const task = tasks.find((t) => t.id === id);
    const res = await api.update(id, { completed: !task.completed });
    setTasks((prev) => prev.map((t) => (t.id === id ? res.data : t)));
  };

  const editTask = async (id, title, description) => {
    const res = await api.update(id, { title, description });
    setTasks((prev) => prev.map((t) => (t.id === id ? res.data : t)));
  };

  const deleteTask = async (id) => {
    await api.delete(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  return { tasks, loading, error, addTask, toggleTask, editTask, deleteTask, reload: load };
}
